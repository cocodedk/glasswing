/* Shared helpers: seeded RNG, clamping, culling and disc drawing. */
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // Mulberry32-style seeded generator; the same seed gives the same garden.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // True when a point (with padding) lies inside the visible world rectangle.
  function visible(view, x, y, padX, padY) {
    return x > view.left - padX && x < view.right + padX &&
           y > view.top - padY && y < view.bottom + padY;
  }

  function disc(ctx, x, y, r, fill) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill();
  }

  // Filled ellipse, rotated by rot radians.
  function oval(ctx, x, y, rx, ry, rot, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
    ctx.fillStyle = fill; ctx.fill();
  }

  // Traces a polyline of [x, y] points; begin=false appends to the current path.
  function polyPath(ctx, pts, close = true, begin = true) {
    if (begin) ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    if (close) ctx.closePath();
  }

  // Strokes short [x, y, dx, dy] hair segments that lie in the view.
  function hairs(ctx, list, v, px, color) {
    ctx.beginPath();
    for (const h of list) {
      if (h[0] < v.left || h[0] > v.right || h[1] < v.top || h[1] > v.bottom) continue;
      ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] + h[2], h[1] + h[3]);
    }
    ctx.strokeStyle = color; ctx.lineWidth = px * 0.8; ctx.stroke();
  }

  window.Util = { TAU, clamp, rng, visible, disc, oval, polyPath, hairs };
})();
