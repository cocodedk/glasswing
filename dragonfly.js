/* Dragonfly: four wings rooted on the dorsal thorax, beating out of phase. */
(function () {
  "use strict";
  const { TAU } = window.Util;
  const CAM_AZ = -18 * Math.PI / 180;
  const CAM_EL = -6 * Math.PI / 180;
  const cosA = Math.cos(CAM_AZ), sinA = Math.sin(CAM_AZ);
  const cosE = Math.cos(CAM_EL), sinE = Math.sin(CAM_EL);

  // Project a body-space vector (x forward, y up, z toward the viewer) to the
  // canvas. The camera sits just behind the near side and slightly below the
  // wing plane, so the wings fan out above the dorsal line.
  function proj(x, y, z) {
    const sx = x * cosA - z * sinA;
    const up = -x * sinA * sinE + y * cosE - z * cosA * sinE;
    return [sx, -up];
  }

  const CHORD = proj(-1, 0, 0); // trailing edge, toward the abdomen

  function create(s) {
    // Two roots per side: fore on the mesothorax, hind on the metathorax.
    // The far pair sits a little higher and further back (parallax).
    const wings = [
      { x: 9.5, y: -16.3, L: 142, W: 21, z: -1, near: false, broad: false, lead: 0 },
      { x: -5.5, y: -18.0, L: 132, W: 29, z: -1, near: false, broad: true, lead: Math.PI / 2 },
      { x: 13.0, y: -14.5, L: 142, W: 21, z: 1, near: true, broad: false, lead: 0 },
      { x: -2.0, y: -16.2, L: 132, W: 29, z: 1, near: true, broad: true, lead: Math.PI / 2 }
    ];
    let phase = s.wing.phase, rate = s.wing.rate;

    function wing(ctx, w, p, time, zoom, ghost) {
      // Steep stroke plane, with a full upstroke and a shallower downstroke.
      const sn = Math.sin(p);
      const psi = (sn > 0 ? 0.85 : 0.50) * sn;
      const span = proj(0, Math.sin(psi), w.z * Math.cos(psi));
      const a = w.near ? 0.36 : 0.20;
      const shimmer = 0.9 + 0.1 * Math.sin(time * 26 + w.lead * 5);
      ctx.save();
      ctx.transform(span[0], span[1], CHORD[0], CHORD[1], w.x, w.y);
      window.Wings.draw(ctx, w.L, w.W, {
        alpha: ghost ? a * 0.10 : a * shimmer,
        broad: w.broad, near: w.near, ghost,
        sheen: 0.5 + 0.5 * Math.sin(p + w.lead * 2.4),
        detail: zoom > 1.6, pal: s.wings
      });
      ctx.restore();
    }

    // Motion-blur ghosts trail the solid wing, each lagging further behind.
    function drawWing(ctx, i, blur, time, zoom) {
      for (let k = blur; k >= 1; k--) {
        wing(ctx, wings[i], phase + wings[i].lead - k * 0.35, time, zoom, true);
      }
      wing(ctx, wings[i], phase + wings[i].lead, time, zoom, false);
    }

    return {
      update(dt, speed) {
        const target = s.wing.rate + Math.min(28, speed * 0.05);
        rate += (target - rate) * Math.min(1, dt * 6);
        phase = (phase + dt * rate) % (TAU * 1000);
      },
      draw(ctx, x, y, pitch, facing, time, zoom, speed) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(facing > 0 ? pitch : -pitch);
        ctx.scale(facing, 1);
        const blur = speed > 300 ? 4 : (speed > 90 || zoom > 2) ? 3 : 2;

        for (let i = 0; i < 2; i++) drawWing(ctx, i, blur, time, zoom);
        const t = time + s.anim;
        window.Body.legs(ctx, t, s);
        window.Body.abdomen(ctx, t, speed, s);
        window.Body.thorax(ctx, s);
        // The head counter-tilts a little and its gaze drifts in flight.
        const lim = (v) => Math.max(-1, Math.min(1, v));
        window.Body.head(ctx, zoom, s, {
          tilt: Math.max(-0.075, Math.min(0.075, -pitch * 0.18)) +
                Math.sin(time * 0.8 + s.anim * 2) * 0.016,
          gaze: {
            x: Math.sin(time * 0.34 + s.anim * 1.7) * 0.55,
            y: -0.14 + Math.cos(time * 0.27 + s.anim) * 0.26 + lim(pitch * 1.5) * 0.22
          }
        });
        for (let i = 2; i < 4; i++) drawWing(ctx, i, blur, time, zoom);
        ctx.restore();
      }
    };
  }

  window.Dragonfly = { create };
})();
