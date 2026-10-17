/* Head: compound eyes, holoptic seam and face, coloured per species. */
(function () {
  "use strict";
  const { TAU, oval } = window.Util;

  function head(ctx, zoom, s) {
    const H = s.head;
    // Head capsule, almost hidden behind the eyes.
    oval(ctx, 39, -4, 13, 10, 0.05, H.capsule);
    // Far compound eye.
    const far = ctx.createLinearGradient(27, -18, 44, 1);
    far.addColorStop(0, H.far[0]); far.addColorStop(0.55, H.far[1]); far.addColorStop(1, H.far[2]);
    ctx.beginPath(); ctx.ellipse(...H.farEye, 0, TAU);
    ctx.fillStyle = far; ctx.fill();
    ctx.strokeStyle = "rgba(9,36,32,0.22)"; ctx.lineWidth = 0.5; ctx.stroke();

    // Near compound eye, larger and more forward.
    const near = H.nearLinear
      ? ctx.createLinearGradient(0, -17, 0, 4)
      : ctx.createRadialGradient(43, -13, 1.5, H.nearEye[0], H.nearEye[1], 14);
    const ns = H.nearLinear ? [0, 0.35, 0.70, 1] : [0, 0.32, 0.68, 1];
    H.near.forEach((c, i) => near.addColorStop(ns[i], c));
    ctx.beginPath(); ctx.ellipse(...H.nearEye, 0, TAU);
    ctx.fillStyle = near; ctx.fill();
    ctx.strokeStyle = "rgba(8,34,31,0.26)"; ctx.lineWidth = 0.55; ctx.stroke();

    // Fine facets appear only when the camera moves in.
    if (zoom > 2.2) {
      ctx.save(); ctx.beginPath();
      ctx.ellipse(...H.farEye, 0, TAU);
      ctx.ellipse(...H.nearEye, 0, TAU); ctx.clip();
      ctx.fillStyle = H.facet;
      for (let gx = -16; gx <= 16; gx += 1.05) {
        for (let gy = -16; gy <= 16; gy += 1.05) {
          const x = H.nearEye[0] + gx + ((Math.round(gy / 1.05) & 1) ? 0.52 : 0);
          ctx.beginPath(); ctx.arc(x, H.nearEye[1] + gy, 0.21, 0, TAU); ctx.fill();
        }
      }
      ctx.restore();
    }

    // Soft sheen across the near eye.
    ctx.save(); ctx.beginPath();
    ctx.ellipse(...H.nearEye, 0, TAU); ctx.clip();
    const hx = H.nearEye[0] + 3.5, hy = H.nearEye[1] - 5.5;
    const sh = ctx.createRadialGradient(hx, hy, 1, hx, hy, 11);
    sh.addColorStop(0, H.sheen[0]); sh.addColorStop(0.5, H.sheen[1]);
    sh.addColorStop(1, H.sheen[2]);
    ctx.fillStyle = sh; ctx.fillRect(33, -19, 27, 26); ctx.restore();

    // Holoptic seam: a line for most species, a single point for Cordulegaster.
    if (H.seamStyle === "point") {
      ctx.beginPath(); ctx.moveTo(40.8, -17.6);
      ctx.lineTo(42.2, -13.6); ctx.lineTo(39.2, -14.1); ctx.closePath();
      ctx.fillStyle = H.capsule; ctx.fill();
      ctx.beginPath(); ctx.arc(40.8, -17.6, 0.95, 0, TAU);
      ctx.fillStyle = H.seam; ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(46.2, -16.6);
      ctx.quadraticCurveTo(41.5, -18.4, 35.2, -17.4);
      ctx.strokeStyle = H.seam; ctx.lineWidth = 0.7; ctx.stroke();
    }

    // Frons, clypeus and labrum: a small face at the front.
    const fg = ctx.createLinearGradient(46, 1, 53, 7);
    fg.addColorStop(0, H.face[0]); fg.addColorStop(1, H.face[1]);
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
    ctx.fillStyle = H.clypeus; ctx.fill();
    ctx.beginPath(); ctx.ellipse(51.2, 7.5, 1.5, 0.55, 0.1, 0, TAU);
    ctx.fillStyle = H.labrum; ctx.fill();

    // Tiny, dark antennae.
    ctx.strokeStyle = H.antenna; ctx.lineWidth = 0.4; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(52.5, 2.0); ctx.lineTo(56.5, -0.8);
    ctx.moveTo(53.2, 2.8); ctx.lineTo(57.3, 0.8); ctx.stroke();
  }

  window.Body.head = head;
})();
