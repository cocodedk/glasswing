/* Emperor dragonfly from above: wings, abdomen, thorax, head, all overlapping in one coordinate system under one shared shadow. */
(function () {
  "use strict";
  const { TAU } = window.Util;
  const Wings = window.TopWings, Thorax = window.TopBody, Abdomen = window.TopAbdomen, Head = window.TopHead;

  function create(ox, oy) {
    return {
      ox, oy,
      wings: [
        Wings.build(1, "hind", ox, oy), Wings.build(-1, "hind", ox, oy),
        Wings.build(1, "fore", ox, oy), Wings.build(-1, "fore", ox, oy)
      ],
      thorax: Thorax.create(ox, oy),
      abdomen: Abdomen.create(ox, oy)
    };
  }

  // Polygon with consistent (clockwise on screen) winding, so overlapping parts union under nonzero fill.
  function oriented(pts) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      area += a[0] * b[1] - b[0] * a[1];
    }
    return area < 0 ? pts.slice().reverse() : pts;
  }

  function ellipsePts(cx, cy, rx, ry, n) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]);
    }
    return pts;
  }

  // Shared drop shadows: body parts unioned into one path, wings into another, each filled once.
  function shadow(ctx, fly) {
    fill(ctx, fly.wings.map((w) => w.outline), "rgba(12,32,20,0.07)"); // glassy wings cast only a faint shadow
    fill(ctx, [fly.thorax.pts, fly.abdomen.pts, ellipsePts(fly.ox, fly.oy - 144, 26, 17, 32)], "rgba(12,32,20,0.22)");
  }

  function fill(ctx, parts, color) {
    ctx.save();
    ctx.translate(7, 10);
    ctx.beginPath();
    for (const p of parts) {
      oriented(p).forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
      ctx.closePath();
    }
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function draw(ctx, fly, v) {
    shadow(ctx, fly);
    for (const w of fly.wings) Wings.draw(ctx, w, v);
    Abdomen.draw(ctx, fly.abdomen, v);
    Thorax.draw(ctx, fly.thorax, v);
    Head.draw(ctx, fly.ox, fly.oy, v);
  }

  window.TopDragonfly = { create, draw };
})();
