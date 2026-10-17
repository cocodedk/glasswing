/* Body: dragonfly abdomen, thorax, compound eyes and legs. */
(function () {
  "use strict";
  const { TAU } = window.Util, SEG = 10;
  const FAR_EYE = [34.5, -8.5, 9.4, 9.4, 0.1], NEAR_EYE = [46, -6.5, 11.4, 10.4, 0.12];

  function abdomen(ctx, time, speed, zoom) {
    const N = 40, top = [], bot = [], cyAt = [], hwAt = [];
    const sway = Math.sin(time * 1.8 + 0.4) * (0.5 + Math.min(1.4, speed * 0.002));
    for (let i = 0; i <= N; i++) {
      const u = i / N, x = -16 - 134 * u;
      const cy = -1 + 5.5 * Math.pow(u, 1.7) + Math.sin(u * 2.4) * 1.2 + sway * u * u;
      const hw = 9.0 * Math.pow(1 - u, 0.4) + 1.9;
      top.push([x, cy - hw]); bot.push([x, cy + hw]); cyAt.push(cy); hwAt.push(hw);
    }
    ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
    for (let i = 1; i <= N; i++) ctx.lineTo(top[i][0], top[i][1]);
    for (let i = N; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath();

    const g = ctx.createLinearGradient(0, -12, 0, 15);
    g.addColorStop(0.00, "#1d97c6"); g.addColorStop(0.20, "#37c0e7");
    g.addColorStop(0.38, "#57d4f1"); g.addColorStop(0.62, "#3dbfe4");
    g.addColorStop(1.00, "#228eb8");
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip();
    // First segment: green-blue where the abdomen meets the thorax.
    const gg = ctx.createLinearGradient(-16, 0, -44, 0);
    gg.addColorStop(0, "rgba(58,194,190,0.78)");
    gg.addColorStop(1, "rgba(72,200,158,0)");
    ctx.fillStyle = gg; ctx.fillRect(-46, -20, 32, 40);
    // Soft ventral shading, kept matte rather than glossy.
    const vg = ctx.createLinearGradient(0, 4, 0, 16);
    vg.addColorStop(0, "rgba(8,70,96,0)"); vg.addColorStop(1, "rgba(8,64,88,0.28)");
    ctx.fillStyle = vg; ctx.fillRect(-152, 0, 140, 20);
    ctx.restore();
    // Segment seams, with a black dorsal band at each joint.
    ctx.lineCap = "round";
    for (let i = 1; i < SEG; i++) {
      const u = i / SEG, x = -16 - 134 * u;
      const idx = Math.round(u * N), cy = cyAt[idx], hw = hwAt[idx];
      ctx.beginPath(); ctx.moveTo(x, cy - hw * 0.92);
      ctx.quadraticCurveTo(x + 2.1, cy, x, cy + hw * 0.92);
      ctx.strokeStyle = "rgba(10,66,92,0.30)"; ctx.lineWidth = 0.65; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 0.5, cy - hw + 0.2);
      ctx.quadraticCurveTo(x + 1.6, cy - hw * 0.60, x + 0.3, cy - hw * 0.36);
      ctx.strokeStyle = "rgba(6,14,18,0.88)"; ctx.lineWidth = 1.7; ctx.stroke();
    }
    // Continuous black dorsal stripe, widening into those joint bands.
    ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
    for (let i = 1; i <= N; i++) ctx.lineTo(top[i][0], top[i][1]);
    for (let i = N; i >= 0; i--) {
      const u = i / N, frac = (u * SEG) % 1;
      const d = Math.min(frac, 1 - frac);
      const bump = Math.max(0, 1 - d / 0.16);
      const w = Math.min(hwAt[i] * 0.58, 0.8 + 2.0 * bump);
      ctx.lineTo(top[i][0], top[i][1] + w);
    }
    ctx.closePath(); ctx.fillStyle = "rgba(5,12,15,0.92)"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(bot[0][0], bot[0][1]);
    for (let i = 1; i <= N; i++) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.strokeStyle = "rgba(8,58,80,0.34)"; ctx.lineWidth = 0.9; ctx.stroke();
    const tx = -150, ty = 5.4 + sway;
    ctx.beginPath();
    ctx.moveTo(tx, ty); ctx.lineTo(tx - 9, ty + 2.5);
    ctx.moveTo(tx, ty + 2); ctx.lineTo(tx - 8, ty + 6.5);
    ctx.strokeStyle = "#101614"; ctx.lineWidth = 1.2; ctx.stroke();
  }
  function thorax(ctx) {
    ctx.beginPath();
    ctx.moveTo(-21, -4); ctx.lineTo(-17, -12);
    ctx.bezierCurveTo(-8, -16.5, 8, -16.5, 17, -13);
    ctx.lineTo(23, -7);
    ctx.bezierCurveTo(28, -1, 27, 5, 21, 9);
    ctx.lineTo(14, 12);
    ctx.bezierCurveTo(2, 14, -12, 13, -19, 8);
    ctx.lineTo(-22, 3); ctx.closePath();
    const g = ctx.createLinearGradient(-12, -16, 14, 14);
    g.addColorStop(0.00, "#c3e86a"); g.addColorStop(0.34, "#9bd84c");
    g.addColorStop(0.66, "#72bd36"); g.addColorStop(1.00, "#4c9227");
    ctx.fillStyle = g; ctx.fill();
    // Soft dorsal light and thin dark sutures; no teal.
    ctx.beginPath(); ctx.moveTo(-13, -10.5);
    ctx.bezierCurveTo(-5, -15.5, 9, -15.5, 17, -12);
    ctx.strokeStyle = "rgba(232,255,176,0.38)"; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = "rgba(22,48,12,0.62)"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(-18, -10); ctx.quadraticCurveTo(-21, 0, -18, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, -15); ctx.quadraticCurveTo(-11, 0, -4, 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -14); ctx.quadraticCurveTo(13, 0, 14, 10); ctx.stroke();
    ctx.strokeStyle = "rgba(22,48,12,0.34)"; ctx.lineWidth = 0.65;
    ctx.beginPath(); ctx.moveTo(-16, -6); ctx.quadraticCurveTo(-2, 4, 14, 2); ctx.stroke();
    // Wing-root plates, the seam between them, and the waist.
    ctx.beginPath();
    ctx.ellipse(13, -13.2, 5.8, 1.5, -0.10, 0, TAU);
    ctx.ellipse(-2, -14.5, 6.0, 1.6, 0.06, 0, TAU);
    ctx.fillStyle = "rgba(30,52,14,0.62)"; ctx.fill();
    ctx.strokeStyle = "rgba(30,52,14,0.55)"; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(6.5, -14.6); ctx.lineTo(6.5, -12.2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(24, -2, 5, 9, 0.1, 0, TAU);
    ctx.fillStyle = "#7cc23d"; ctx.fill();
    ctx.strokeStyle = "rgba(26,54,14,0.42)"; ctx.lineWidth = 0.7; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-19, 1, 2.6, 7, 0, 0, TAU);
    ctx.fillStyle = "rgba(26,52,12,0.45)"; ctx.fill();
  }
  function head(ctx, zoom) {
    // Head capsule, almost hidden behind the eyes.
    ctx.beginPath(); ctx.ellipse(39, -4, 13, 10, 0.05, 0, TAU);
    ctx.fillStyle = "#2b441c"; ctx.fill();
    // Far compound eye.
    const far = ctx.createLinearGradient(27, -18, 44, 1);
    far.addColorStop(0, "#7ed0b6"); far.addColorStop(0.55, "#3d9d92");
    far.addColorStop(1, "#155a55");
    ctx.beginPath(); ctx.ellipse(...FAR_EYE, 0, TAU);
    ctx.fillStyle = far; ctx.fill();
    ctx.strokeStyle = "rgba(9,36,32,0.22)"; ctx.lineWidth = 0.5; ctx.stroke();

    // Near compound eye, larger and more forward.
    const near = ctx.createRadialGradient(43, -13, 1.5, 46, -6.5, 14);
    near.addColorStop(0, "#a9e8cf"); near.addColorStop(0.32, "#63c4b0");
    near.addColorStop(0.68, "#2e8e84"); near.addColorStop(1, "#11524f");
    ctx.beginPath(); ctx.ellipse(...NEAR_EYE, 0, TAU);
    ctx.fillStyle = near; ctx.fill();
    ctx.strokeStyle = "rgba(8,34,31,0.26)"; ctx.lineWidth = 0.55; ctx.stroke();

    // Fine facets appear only when the camera moves in.
    if (zoom > 2.2) {
      ctx.save(); ctx.beginPath();
      ctx.ellipse(...FAR_EYE, 0, TAU);
      ctx.ellipse(...NEAR_EYE, 0, TAU); ctx.clip();
      ctx.fillStyle = "rgba(8,52,48,0.24)";
      for (let gx = -16; gx <= 16; gx += 1.05) {
        for (let gy = -16; gy <= 16; gy += 1.05) {
          const x = 46 + gx + ((Math.round(gy / 1.05) & 1) ? 0.52 : 0);
          ctx.beginPath(); ctx.arc(x, -6.5 + gy, 0.21, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    }

    // Soft sheen across the near eye.
    ctx.save(); ctx.beginPath();
    ctx.ellipse(...NEAR_EYE, 0, TAU); ctx.clip();
    const sh = ctx.createRadialGradient(49.5, -12, 1, 49.5, -12, 11);
    sh.addColorStop(0, "rgba(236,255,246,0.30)");
    sh.addColorStop(0.5, "rgba(210,255,242,0.10)");
    sh.addColorStop(1, "rgba(210,255,242,0)");
    ctx.fillStyle = sh; ctx.fillRect(33, -19, 27, 26); ctx.restore();

    // Holoptic seam where the two eye domes meet along the top.
    ctx.beginPath(); ctx.moveTo(46.2, -16.6);
    ctx.quadraticCurveTo(41.5, -18.4, 35.2, -17.4);
    ctx.strokeStyle = "rgba(8,28,26,0.55)"; ctx.lineWidth = 0.7; ctx.stroke();

    // Frons, clypeus and labrum: a small yellow-green face at the front.
    const fg = ctx.createLinearGradient(46, 1, 53, 7);
    fg.addColorStop(0, "#a9cc4a"); fg.addColorStop(1, "#d3dc86");
    ctx.beginPath();
    ctx.moveTo(45.5, 2.2);
    ctx.quadraticCurveTo(50.5, 0.6, 54.0, 3.0);
    ctx.quadraticCurveTo(55.2, 4.8, 53.6, 6.2);
    ctx.quadraticCurveTo(49.5, 7.6, 46.2, 6.0);
    ctx.quadraticCurveTo(44.6, 4.2, 45.5, 2.2);
    ctx.closePath();
    ctx.fillStyle = fg; ctx.fill();
    ctx.strokeStyle = "rgba(42,64,16,0.22)"; ctx.lineWidth = 0.4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(50.8, 6.5, 2.3, 0.8, 0.12, 0, TAU);
    ctx.fillStyle = "#d7df98"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(51.2, 7.5, 1.5, 0.55, 0.1, 0, TAU);
    ctx.fillStyle = "#46501f"; ctx.fill();

    // Tiny, dark antennae.
    ctx.strokeStyle = "#141a11"; ctx.lineWidth = 0.4; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(52.5, 2.0); ctx.lineTo(56.5, -0.8);
    ctx.moveTo(53.2, 2.8); ctx.lineTo(57.3, 0.8); ctx.stroke();
  }

  function legs(ctx, time) {
    ctx.lineCap = "round";
    for (let pass = 0; pass < 2; pass++) {
      const far = pass === 0;
      ctx.strokeStyle = far ? "rgba(10,14,11,0.55)" : "#10140f";
      ctx.lineWidth = far ? 0.65 : 0.95;
      for (let i = 0; i < 3; i++) {
        const x = 20 - i * 7 + (far ? -1.5 : 0), y = 7 + i * 1.2;
        const lift = Math.sin(time * 2 + i) * 0.8;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 7, y + 9, x + 4, y + 13 + lift);
        ctx.lineTo(x + 12, y + 15 + lift); ctx.lineTo(x + 15, y + 19 + lift);
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + 8, y + 14 + lift); ctx.lineTo(x + 10, y + 11 + lift);
        ctx.moveTo(x + 10, y + 15 + lift); ctx.lineTo(x + 12, y + 12 + lift);
        ctx.stroke();
      }
    }
  }

  window.Body = { abdomen, thorax, head, legs };
})();
