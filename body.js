/* Body: dragonfly abdomen, thorax and legs, coloured per species. */
(function () {
  "use strict";
  const { TAU, oval } = window.Util, SEG = 10;

  // Start a fresh path through the points of an open polyline.
  function polyline(ctx, pts) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  }

  function abdomen(ctx, time, speed, s) {
    const A = s.abdomen, N = 40, top = [], bot = [], cyAt = [], hwAt = [];
    const sway = Math.sin(time * 1.8 + 0.4) * (0.5 + Math.min(1.4, speed * 0.002));
    for (let i = 0; i <= N; i++) {
      const u = i / N, x = -16 - A.length * u;
      const cy = -1 + 5.5 * Math.pow(u, 1.7) + Math.sin(u * 2.4) * 1.2 + sway * u * u;
      const hw = A.width * Math.pow(1 - u, 0.4) + 1.9;
      top.push([x, cy - hw]); bot.push([x, cy + hw]); cyAt.push(cy); hwAt.push(hw);
    }
    polyline(ctx, top);
    for (let i = N; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, -12, 0, 15);
    A.body.forEach((c, i) => g.addColorStop([0, 0.20, 0.38, 0.62, 1][i], c));
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    if (A.lengthGrad) {
      const lg = ctx.createLinearGradient(-16, 0, -16 - A.length, 0);
      lg.addColorStop(0, A.lengthGrad[0]); lg.addColorStop(1, A.lengthGrad[1]);
      ctx.fillStyle = lg; ctx.fillRect(-A.length - 18, -20, A.length + 20, 40);
    }
    if (A.collar) {
      const gg = ctx.createLinearGradient(-16, 0, -44, 0);
      gg.addColorStop(0, A.collar[0]); gg.addColorStop(1, A.collar[1]);
      ctx.fillStyle = gg; ctx.fillRect(-46, -20, 32, 40);
    }
    if (A.vent) {
      const vg = ctx.createLinearGradient(0, 4, 0, 16);
      vg.addColorStop(0, A.vent[0]); vg.addColorStop(1, A.vent[1]);
      ctx.fillStyle = vg; ctx.fillRect(-A.length - 18, 0, A.length + 6, 20);
    }
    ctx.restore();

    // Segment seams, with a dark dorsal band at each joint.
    ctx.lineCap = "round";
    for (let i = 1; i < SEG; i++) {
      const u = i / SEG, x = -16 - A.length * u;
      const idx = Math.round(u * N), cy = cyAt[idx], hw = hwAt[idx];
      ctx.beginPath(); ctx.moveTo(x, cy - hw * 0.92);
      ctx.quadraticCurveTo(x + 2.1, cy, x, cy + hw * 0.92);
      ctx.strokeStyle = A.seam; ctx.lineWidth = 0.65; ctx.stroke();
      if (A.dorsal) {
        ctx.beginPath(); ctx.moveTo(x - 0.5, cy - hw + 0.2);
        ctx.quadraticCurveTo(x + 1.6, cy - hw * 0.60, x + 0.3, cy - hw * 0.36);
        ctx.strokeStyle = A.dorsal; ctx.lineWidth = 1.7; ctx.stroke();
      }
    }
    // One bright ring per segment (golden-ringed).
    if (A.ring) {
      for (let i = 0; i < SEG; i++) {
        const u = (i + 0.16) / SEG, x = -16 - A.length * u;
        const idx = Math.round(u * N), cy = cyAt[idx], hw = hwAt[idx];
        ctx.beginPath(); ctx.moveTo(x, cy - hw * 0.90);
        ctx.quadraticCurveTo(x + 1.8, cy, x, cy + hw * 0.90);
        ctx.strokeStyle = A.ring; ctx.lineWidth = A.ringW; ctx.stroke();
      }
    }
    // Continuous dorsal stripe, widening into the joint bands.
    if (A.dorsal) {
      polyline(ctx, top);
      for (let i = N; i >= 0; i--) {
        const u = i / N, frac = (u * SEG) % 1;
        const d = Math.min(frac, 1 - frac);
        const bump = Math.max(0, 1 - d / 0.16);
        const w = Math.min(hwAt[i] * A.dorsalW, 0.8 + 2.0 * bump);
        ctx.lineTo(top[i][0], top[i][1] + w);
      }
      ctx.closePath(); ctx.fillStyle = A.dorsal; ctx.fill();
    }
    polyline(ctx, bot);
    ctx.strokeStyle = A.edge; ctx.lineWidth = 0.9; ctx.stroke();
    const tx = -A.length - 16, ty = 5.4 + sway;
    ctx.beginPath();
    ctx.moveTo(tx, ty); ctx.lineTo(tx - 9, ty + 2.5);
    ctx.moveTo(tx, ty + 2); ctx.lineTo(tx - 8, ty + 6.5);
    ctx.strokeStyle = A.tail; ctx.lineWidth = 1.2; ctx.stroke();
  }

  function thorax(ctx, s) {
    const T = s.thorax;
    ctx.beginPath();
    ctx.moveTo(-21, -4); ctx.lineTo(-17, -12);
    ctx.bezierCurveTo(-8, -16.5, 8, -16.5, 17, -13);
    ctx.lineTo(23, -7);
    ctx.bezierCurveTo(28, -1, 27, 5, 21, 9);
    ctx.lineTo(14, 12);
    ctx.bezierCurveTo(2, 14, -12, 13, -19, 8);
    ctx.lineTo(-22, 3); ctx.closePath();
    const g = ctx.createLinearGradient(-12, -16, 14, 14);
    g.addColorStop(0.00, T.body[0]); g.addColorStop(0.34, T.body[1]);
    g.addColorStop(0.66, T.body[2]); g.addColorStop(1.00, T.body[3]);
    ctx.fillStyle = g; ctx.fill();
    // Soft dorsal light and thin dark sutures.
    ctx.beginPath(); ctx.moveTo(-13, -10.5);
    ctx.bezierCurveTo(-5, -15.5, 9, -15.5, 17, -12);
    ctx.strokeStyle = T.light; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = T.suture; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(-18, -10); ctx.quadraticCurveTo(-21, 0, -18, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -15); ctx.quadraticCurveTo(-11, 0, -4, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -14); ctx.quadraticCurveTo(13, 0, 14, 10); ctx.stroke();
    ctx.strokeStyle = T.suture2; ctx.lineWidth = 0.65;
    ctx.beginPath(); ctx.moveTo(-16, -6); ctx.quadraticCurveTo(-2, 4, 14, 2); ctx.stroke();
    if (T.stripes) {
      ctx.strokeStyle = T.stripes; ctx.lineWidth = 1.9; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-15, -11);
      ctx.quadraticCurveTo(-8, -2, -6, 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1, -14);
      ctx.quadraticCurveTo(8, -4, 11, 8); ctx.stroke();
    }
    // Wing-root plates, the seam between them, and the waist.
    ctx.beginPath();
    ctx.ellipse(13, -13.2, 5.8, 1.5, -0.10, 0, TAU);
    ctx.ellipse(-2, -14.5, 6.0, 1.6, 0.06, 0, TAU);
    ctx.fillStyle = T.plate; ctx.fill();
    ctx.strokeStyle = T.plateLine; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(6.5, -14.6); ctx.lineTo(6.5, -12.2); ctx.stroke();
    oval(ctx, 24, -2, 5, 9, 0.1, T.waist);
    ctx.strokeStyle = T.waistLine; ctx.lineWidth = 0.7; ctx.stroke();
    oval(ctx, -19, 1, 2.6, 7, 0, T.back);
  }

  function legs(ctx, time, s) {
    const L = s.legs;
    ctx.lineCap = "round";
    for (let pass = 0; pass < 2; pass++) {
      const far = pass === 0;
      ctx.strokeStyle = far ? L.far : L.color;
      ctx.lineWidth = far ? 0.65 : 0.95;
      for (let i = 0; i < 3; i++) {
        const x = 20 - i * 7 + (far ? -1.5 : 0), y = 7 + i * 1.2;
        const lift = Math.sin(time * 2 + i) * 0.8;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 7, y + 9, x + 4, y + 13 + lift);
        ctx.lineTo(x + 12, y + 15 + lift); ctx.lineTo(x + 15, y + 19 + lift);
        ctx.stroke();
        if (L.stripe && !far) {
          ctx.strokeStyle = L.stripe; ctx.lineWidth = 0.32;
          ctx.beginPath(); ctx.moveTo(x + 0.3, y + 0.8);
          ctx.quadraticCurveTo(x + 7, y + 9, x + 4, y + 12.6 + lift);
          ctx.stroke();
          ctx.strokeStyle = L.color; ctx.lineWidth = 0.95;
        }
        ctx.beginPath(); ctx.moveTo(x + 8, y + 14 + lift); ctx.lineTo(x + 10, y + 11 + lift);
        ctx.moveTo(x + 10, y + 15 + lift); ctx.lineTo(x + 12, y + 12 + lift);
        ctx.stroke();
      }
    }
  }

  window.Body = { abdomen, thorax, legs };
})();
