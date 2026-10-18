/* Body from above: apple-green thorax with stripes, sky-blue abdomen with ten segment marks, cerci and fine hairs when zoomed. */
(function () {
  "use strict";
  const { rng, TAU } = window.Util;
  const LEN = 150, TOP = -40, SEG = LEN / 10, N = 40;     // abdomen runs from TOP down the body
  const THX_Y = -88, THX_RX = 19, THX_RY = 40;             // thorax ellipse, relative to origin

  // Abdomen is about a third of the thorax width (thorax is 2 * THX_RX = 38 units).
  const halfWidth = (t) => 4.5 + 2 * Math.pow(Math.sin(Math.PI * (0.1 + 0.8 * t)), 0.8);

  function path(ctx, pts) {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
  }

  // Builds the body at origin (ox, oy): abdomen outline and hair positions.
  function create(ox, oy) {
    const r = rng(4242);
    const abd = [], hairs = [];
    for (let i = 0; i <= N; i++) abd.push([ox - halfWidth(i / N), oy + TOP + (i / N) * LEN]);
    for (let i = N; i >= 0; i--) abd.push([ox + halfWidth(i / N), oy + TOP + (i / N) * LEN]);
    for (let i = 0; i < 90; i++) {
      const t = r(), side = r() < 0.5 ? -1 : 1;
      hairs.push([ox + side * halfWidth(t), oy + TOP + t * LEN,
        side * (0.5 + r() * 0.6), (r() - 0.3) * 0.8]);
    }
    for (let i = 0; i < 60; i++) {
      const a = r() * TAU;
      hairs.push([ox + Math.cos(a) * THX_RX, oy + THX_Y + Math.sin(a) * THX_RY,
        Math.cos(a) * 0.7, Math.sin(a) * 0.7]);
    }
    return { ox, oy, abd, hairs };
  }

  // Filled shape only, used for the drop shadow.
  function silhouette(ctx, b, color) {
    path(ctx, b.abd);
    ctx.fillStyle = color; ctx.fill();
    ctx.beginPath(); ctx.ellipse(b.ox, b.oy + THX_Y, THX_RX, THX_RY, 0, 0, TAU);
    ctx.fill();
  }

  function abdomen(ctx, b, px) {
    const { ox, oy } = b;
    const g = ctx.createLinearGradient(ox - 6, 0, ox + 6, 0);
    g.addColorStop(0, "#1d97c6"); g.addColorStop(0.5, "#57d4f1"); g.addColorStop(1, "#228eb8");
    path(ctx, b.abd);
    ctx.fillStyle = g; ctx.fill();
    // Segment sutures.
    ctx.beginPath();
    for (let i = 1; i < 10; i++) {
      const y = oy + TOP + i * SEG, w = halfWidth(i / 10);
      ctx.moveTo(ox - w, y); ctx.lineTo(ox + w, y);
    }
    ctx.strokeStyle = "rgba(10,66,92,0.3)"; ctx.lineWidth = px * 1.1; ctx.stroke();
    // Black dorsal stripe.
    ctx.beginPath(); ctx.moveTo(ox, oy + TOP); ctx.lineTo(ox, oy + TOP + LEN * 0.98);
    ctx.strokeStyle = "rgba(5,12,15,0.92)"; ctx.lineWidth = px * 1.4; ctx.stroke();
    // One small black band per segment, across the stripe.
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      ctx.rect(ox - 2.6, oy + TOP + (i + 0.5) * SEG - 1, 5.2, 2);
    }
    ctx.fillStyle = "rgba(5,12,15,0.92)"; ctx.fill();
    // Cerci at the tip.
    ctx.beginPath();
    for (const s of [-1, 1]) {
      ctx.moveTo(ox + s * 1.2, oy + TOP + LEN);
      ctx.lineTo(ox + s * 2.8, oy + TOP + LEN + 12);
    }
    ctx.strokeStyle = "#101614"; ctx.lineWidth = px * 1.6; ctx.lineCap = "round"; ctx.stroke();
  }

  function thorax(ctx, b, px) {
    const { ox } = b, cy = b.oy + THX_Y;
    const g = ctx.createRadialGradient(ox - 5, cy - 12, 2, ox, cy, 42);
    g.addColorStop(0, "#c3e86a"); g.addColorStop(0.45, "#9bd84c"); g.addColorStop(1, "#4c9227");
    ctx.beginPath(); ctx.ellipse(ox, cy, THX_RX, THX_RY, 0, 0, TAU);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "rgba(30,52,14,0.55)"; ctx.lineWidth = px * 1.4; ctx.stroke();
    // Mid-dorsal line and oblique sutures.
    ctx.beginPath(); ctx.moveTo(ox, cy - THX_RY + 3); ctx.lineTo(ox, cy + THX_RY * 0.7);
    for (const s of [-1, 1]) {
      ctx.moveTo(ox + s * 6, cy - 22); ctx.lineTo(ox + s * 13, cy + 8);
    }
    ctx.strokeStyle = "rgba(22,48,12,0.5)"; ctx.lineWidth = px * 1.2; ctx.stroke();
    // Pale humeral stripes.
    ctx.beginPath();
    for (const s of [-1, 1]) {
      ctx.moveTo(ox + s * 7, cy - 30);
      ctx.quadraticCurveTo(ox + s * 9, cy, ox + s * 7, cy + 26);
    }
    ctx.strokeStyle = "rgba(232,255,176,0.42)"; ctx.lineWidth = px * 2.2; ctx.stroke();
  }

  function hairDraw(ctx, b, v, px) {
    ctx.beginPath();
    for (const h of b.hairs) {
      if (h[0] < v.left || h[0] > v.right || h[1] < v.top || h[1] > v.bottom) continue;
      ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] + h[2], h[1] + h[3]);
    }
    ctx.strokeStyle = "rgba(240,255,200,0.55)"; ctx.lineWidth = px * 0.8; ctx.stroke();
  }

  function draw(ctx, b, v) {
    const px = 1 / v.scale;
    abdomen(ctx, b, px);
    thorax(ctx, b, px);
    if (v.scale > 25) hairDraw(ctx, b, v, px);
  }

  window.TopBody = { create, draw, silhouette };
})();
