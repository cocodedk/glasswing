/* Head from above: two large blue-green compound eyes on a seam, a small yellow-green frons, facets only when zoomed in. */
(function () {
  "use strict";
  const { TAU } = window.Util;
  const EYE_RX = 15, EYE_RY = 15, EYE_X = 11, EYE_Y = -144; // the eyes overlap and meet along a seam on top
  const SEAM = EYE_RY * Math.sqrt(1 - Math.pow(EYE_X / EYE_RX, 2)); // half-length of that seam
  const SQ3 = Math.sqrt(3);

  function hexPath(ctx, x, y, r) {
    ctx.moveTo(x + r, y);
    for (let k = 1; k < 6; k++) {
      ctx.lineTo(x + r * Math.cos((k * TAU) / 6), y + r * Math.sin((k * TAU) / 6));
    }
    ctx.closePath();
  }

  // Hexagonal facets of one eye, clipped to its outline and culled to the view.
  function facets(ctx, ex, ey, v) {
    const r = 8 / v.scale; // about 8 CSS px per facet
    const hx = 1.5 * r, hy = SQ3 * r;
    const x0 = Math.max(ex - EYE_RX, v.left), x1 = Math.min(ex + EYE_RX, v.right);
    const y0 = Math.max(ey - EYE_RY, v.top), y1 = Math.min(ey + EYE_RY, v.bottom);
    if (x0 >= x1 || y0 >= y1) return;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(ex, ey, EYE_RX, EYE_RY, 0, 0, TAU); ctx.clip();
    ctx.beginPath();
    for (let i = Math.floor((x0 - ex) / hx) - 1; i * hx <= x1 - ex + hx; i++) {
      const cx = ex + i * hx, off = i & 1 ? hy / 2 : 0;
      for (let j = Math.floor((y0 - ey - off) / hy) - 1; ey + off + j * hy <= y1 + hy; j++) {
        hexPath(ctx, cx, ey + off + j * hy, r);
      }
    }
    ctx.strokeStyle = "rgba(5,42,38,0.34)"; ctx.lineWidth = 0.7 / v.scale; ctx.stroke();
    ctx.restore();
  }

  function eye(ctx, ex, ey, v) {
    const g = ctx.createRadialGradient(ex - 4, ey - 5, 1, ex, ey, 17);
    g.addColorStop(0, "#7fd8c3"); g.addColorStop(0.35, "#3aa79d");
    g.addColorStop(0.75, "#126a70"); g.addColorStop(1, "#0b4652");
    ctx.beginPath(); ctx.ellipse(ex, ey, EYE_RX, EYE_RY, 0, 0, TAU);
    ctx.fillStyle = g; ctx.fill();
    if (EYE_RX * v.scale > 60) facets(ctx, ex, ey, v);
    ctx.beginPath(); ctx.ellipse(ex, ey, EYE_RX, EYE_RY, 0, 0, TAU);
    ctx.strokeStyle = "rgba(5,28,24,0.6)"; ctx.lineWidth = 1.2 / v.scale; ctx.stroke();
    // Soft sheen on the upper left of each eye.
    const s = ctx.createRadialGradient(ex - 4, ey - 6, 0.5, ex - 4, ey - 6, 9);
    s.addColorStop(0, "rgba(236,255,246,0.32)"); s.addColorStop(1, "rgba(236,255,246,0)");
    ctx.beginPath(); ctx.ellipse(ex - 4, ey - 6, 9, 9, 0, 0, TAU);
    ctx.fillStyle = s; ctx.fill();
  }

  function draw(ctx, ox, oy, v) {
    const px = 1 / v.scale;
    // Narrow neck and occiput; the eyes hide the neck.
    ctx.beginPath(); ctx.ellipse(ox, oy - 132, 9, 7, 0, 0, TAU);
    ctx.fillStyle = "#1a3b31"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(ox, oy - 136, 14, 6, 0, 0, TAU);
    ctx.fillStyle = "#1a3b31"; ctx.fill();
    // Small frons at the front, tucked under the eyes so only a crescent shows.
    ctx.beginPath(); ctx.ellipse(ox, oy - 157, 6.5, 4.5, 0, 0, TAU);
    ctx.fillStyle = "#d3dc86"; ctx.fill();
    ctx.strokeStyle = "rgba(46,48,20,0.5)"; ctx.lineWidth = px * 0.8; ctx.stroke();
    // Each eye is clipped to its own side of the midline, so the two meet along a straight seam
    // instead of one globe overlapping the other.
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.beginPath(); ctx.rect(s < 0 ? ox - 40 : ox, oy + EYE_Y - 40, 40, 80); ctx.clip();
      eye(ctx, ox + s * EYE_X, oy + EYE_Y, v);
      ctx.restore();
    }
    // Seam where the eyes meet on top of the head.
    ctx.beginPath();
    ctx.moveTo(ox, oy + EYE_Y - SEAM); ctx.lineTo(ox, oy + EYE_Y + SEAM);
    ctx.strokeStyle = "rgba(5,28,24,0.62)"; ctx.lineWidth = px * 1.3; ctx.stroke();
  }

  window.TopHead = { draw, EYE_Y };
})();
