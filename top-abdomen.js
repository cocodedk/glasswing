/* Abdomen from above: ten rounded segments, a swollen S2-S3, a waist, a tapering tube, a thin dorsal stripe and bow marks at the joints. */
(function () {
  "use strict";
  const A0 = -62, A1 = 112, LEN = A1 - A0; // starts inside the back of the thorax
  const N = 200;                            // 20 samples per segment
  const bump = (t, c, w) => Math.exp(-((t - c) * (t - c)) / (2 * w * w));

  // Half-width along the body: swollen at S2-S3, a waist at S3-S4, then tapering to S10.
  const base = (t) => 1.5 * (4.2 + 2.2 * bump(t, 0.17, 0.08) - 1.0 * bump(t, 0.3, 0.04) - 1.4 * t);
  // Pinch slightly at each joint so every segment reads as a rounded unit.
  const halfWidth = (t) => {
    const f = (t * 10) % 1;
    return base(t) * (0.86 + 0.14 * Math.sin(Math.PI * f));
  };
  const yAt = (oy, t) => oy + A0 + t * LEN;

  function create(ox, oy) {
    const left = [], right = [], hairs = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, w = halfWidth(t), y = yAt(oy, t);
      left.push([ox - w, y]);
      right.push([ox + w, y]);
    }
    const pts = left.concat(right.reverse());
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 60; i++) {
      const t = rnd(), side = rnd() < 0.5 ? -1 : 1;
      hairs.push([ox + side * halfWidth(t), yAt(oy, t), side * (0.5 + rnd() * 0.6), (rnd() - 0.3) * 0.8]);
    }
    return { ox, oy, pts, hairs };
  }

  function closed(ctx, pts) {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
  }

  function draw(ctx, a, v) {
    const { ox, oy } = a, px = 1 / v.scale;
    const g = ctx.createLinearGradient(ox - 7, 0, ox + 7, 0);
    g.addColorStop(0, "#1d97c6"); g.addColorStop(0.5, "#57d4f1"); g.addColorStop(1, "#228eb8");
    closed(ctx, a.pts);
    ctx.fillStyle = g; ctx.fill();
    // Curved joint sutures that bow with the body.
    ctx.beginPath();
    for (let k = 1; k < 10; k++) {
      const t = k / 10, y = yAt(oy, t), w = halfWidth(t);
      ctx.moveTo(ox - w, y); ctx.quadraticCurveTo(ox, y + 1.8, ox + w, y);
    }
    ctx.strokeStyle = "rgba(10,66,92,0.3)"; ctx.lineWidth = px * 0.9; ctx.stroke();
    // One continuous thin dorsal stripe.
    ctx.beginPath(); ctx.moveTo(ox, yAt(oy, 0.02)); ctx.lineTo(ox, yAt(oy, 0.98));
    ctx.strokeStyle = "rgba(5,12,15,0.92)"; ctx.lineWidth = px * 1.4; ctx.stroke();
    // Small forward-pointing bow marks at the joints, following the curvature.
    ctx.beginPath();
    for (let k = 1; k < 10; k++) {
      const t = k / 10, y = yAt(oy, t), w = 2.2;
      ctx.moveTo(ox, y - 2.4);
      ctx.quadraticCurveTo(ox + w * 0.6, y + 0.4, ox + w, y + 1.6);
      ctx.lineTo(ox - w, y + 1.6);
      ctx.quadraticCurveTo(ox - w * 0.6, y + 0.4, ox, y - 2.4);
    }
    ctx.fillStyle = "rgba(5,12,15,0.92)"; ctx.fill();
    // Cerci at the tip.
    ctx.beginPath();
    for (const s of [-1, 1]) {
      ctx.moveTo(ox + s * 1.2, A1 + oy - 1);
      ctx.quadraticCurveTo(ox + s * 2.6, A1 + oy + 5, ox + s * 3.4, A1 + oy + 11);
    }
    ctx.strokeStyle = "#101614"; ctx.lineWidth = px * 1.6; ctx.lineCap = "round"; ctx.stroke();
    if (v.scale > 25) hairDraw(ctx, a, v, px);
  }

  function hairDraw(ctx, a, v, px) {
    ctx.beginPath();
    for (const h of a.hairs) {
      if (h[0] < v.left || h[0] > v.right || h[1] < v.top || h[1] > v.bottom) continue;
      ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] + h[2], h[1] + h[3]);
    }
    ctx.strokeStyle = "rgba(240,255,200,0.5)"; ctx.lineWidth = px * 0.8; ctx.stroke();
  }

  window.TopAbdomen = { create, draw };
})();
