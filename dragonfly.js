/* Dragonfly: four wings rooted on the dorsal thorax, beating out of phase. */
(function () {
  "use strict";
  const TAU = Math.PI * 2;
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

  function create() {
    // Two roots per side: fore on the mesothorax, hind on the metathorax.
    // The far pair sits a little higher and further back (parallax).
    const wings = [
      { x: 9.5, y: -16.3, L: 142, W: 21, z: -1, near: false, broad: false, lead: 0 },
      { x: -5.5, y: -18.0, L: 132, W: 29, z: -1, near: false, broad: true, lead: Math.PI / 2 },
      { x: 13.0, y: -14.5, L: 142, W: 21, z: 1, near: true, broad: false, lead: 0 },
      { x: -2.0, y: -16.2, L: 132, W: 29, z: 1, near: true, broad: true, lead: Math.PI / 2 }
    ];
    let phase = 0, rate = 46;

    function wing(ctx, w, p, time, zoom, ghost) {
      // Steep stroke plane, with a full upstroke and a shallower downstroke.
      const s = Math.sin(p);
      const psi = (s > 0 ? 0.85 : 0.50) * s;
      const span = proj(0, Math.sin(psi), w.z * Math.cos(psi));
      const a = w.near ? 0.36 : 0.20;
      const shimmer = 0.9 + 0.1 * Math.sin(time * 26 + w.lead * 5);
      ctx.save();
      ctx.transform(span[0], span[1], CHORD[0], CHORD[1], w.x, w.y);
      window.Wings.draw(ctx, w.L, w.W, {
        alpha: ghost ? a * 0.10 : a * shimmer,
        broad: w.broad, near: w.near, ghost,
        sheen: 0.5 + 0.5 * Math.sin(p + w.lead * 2.4),
        detail: zoom > 1.6
      });
      ctx.restore();
    }

    return {
      update(dt, speed) {
        const target = 46 + Math.min(28, speed * 0.05);
        rate += (target - rate) * Math.min(1, dt * 6);
        phase = (phase + dt * rate) % (TAU * 1000);
      },
      draw(ctx, x, y, pitch, facing, time, zoom, speed) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(facing > 0 ? pitch : -pitch);
        ctx.scale(facing, 1);
        const blur = speed > 300 ? 4 : (speed > 90 || zoom > 2) ? 3 : 2;

        for (let i = 0; i < 2; i++) {
          for (let k = blur; k >= 1; k--) {
            wing(ctx, wings[i], phase + wings[i].lead - k * 0.35, time, zoom, true);
          }
          wing(ctx, wings[i], phase + wings[i].lead, time, zoom, false);
        }
        window.Body.legs(ctx, time);
        window.Body.abdomen(ctx, time, speed, zoom);
        window.Body.thorax(ctx);
        window.Body.head(ctx, zoom);
        for (let i = 2; i < 4; i++) {
          for (let k = blur; k >= 1; k--) {
            wing(ctx, wings[i], phase + wings[i].lead - k * 0.35, time, zoom, true);
          }
          wing(ctx, wings[i], phase + wings[i].lead, time, zoom, false);
        }
        ctx.restore();
      }
    };
  }

  window.Dragonfly = { create };
})();
