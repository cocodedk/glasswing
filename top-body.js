/* Thorax from above: an elongated rounded box with mid-dorsal and humeral stripes and fine hairs when zoomed. */
(function () {
  "use strict";
  const { rng, TAU, polyPath, hairs } = window.Util;
  const CY = -92, RX = 19, RY = 36, EXP = 2.6; // superellipse centre and radii, relative to origin
  const N = 72;

  // Outline of a rounded box: |x/RX|^EXP + |y/RY|^EXP = 1.
  function outline(ox, oy) {
    const pts = [], e = 2 / EXP;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU, c = Math.cos(a), s = Math.sin(a);
      pts.push([ox + RX * Math.sign(c) * Math.pow(Math.abs(c), e),
        oy + CY + RY * Math.sign(s) * Math.pow(Math.abs(s), e)]);
    }
    return pts;
  }

  function create(ox, oy) {
    const r = rng(4243), pts = outline(ox, oy), hairs = [];
    for (let i = 0; i < 60; i++) {
      const p = pts[Math.floor(r() * N)];
      const dx = p[0] - ox, dy = p[1] - (oy + CY);
      const len = Math.hypot(dx, dy) || 1;
      hairs.push([p[0], p[1], (dx / len) * 0.7, (dy / len) * 0.7]);
    }
    return { ox, oy, pts, hairs };
  }

  function draw(ctx, b, v) {
    const { ox } = b, cy = b.oy + CY, px = 1 / v.scale;
    const g = ctx.createRadialGradient(ox - 5, cy - 12, 2, ox, cy, 42);
    g.addColorStop(0, "#c3e86a"); g.addColorStop(0.45, "#9bd84c"); g.addColorStop(1, "#4c9227");
    polyPath(ctx, b.pts);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "rgba(30,52,14,0.55)"; ctx.lineWidth = px * 1.4; ctx.stroke();
    // Mid-dorsal line and oblique sutures.
    ctx.beginPath(); ctx.moveTo(ox, cy - RY + 4); ctx.lineTo(ox, cy + RY * 0.8);
    for (const s of [-1, 1]) { ctx.moveTo(ox + s * 6, cy - 22); ctx.lineTo(ox + s * 13, cy + 8); }
    ctx.strokeStyle = "rgba(22,48,12,0.5)"; ctx.lineWidth = px * 1.2; ctx.stroke();
    // Pale humeral stripes.
    ctx.beginPath();
    for (const s of [-1, 1]) {
      ctx.moveTo(ox + s * 7, cy - 30);
      ctx.quadraticCurveTo(ox + s * 9, cy, ox + s * 7, cy + 24);
    }
    ctx.strokeStyle = "rgba(232,255,176,0.42)"; ctx.lineWidth = px * 2.2; ctx.stroke();
    if (v.scale > 25) hairs(ctx, b.hairs, v, px, "rgba(240,255,200,0.55)");
  }

  window.TopBody = { create, draw };
})();
