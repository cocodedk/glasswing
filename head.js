/* Head: broad holoptic head, small face band and narrow neck to the thorax. */
(function () {
  "use strict";
  const { TAU } = window.Util;
  const PIVOT = [30.4, -5.0];

  function neck(ctx, H) {
    ctx.beginPath();
    ctx.moveTo(21.6, -6.8);
    ctx.bezierCurveTo(25.0, -8.8, 28.8, -9.2, 32.0, -8.2);
    ctx.quadraticCurveTo(33.0, -4.5, 32.2, -1.2);
    ctx.bezierCurveTo(28.4, -0.2, 24.2, 1.0, 21.2, 1.8);
    ctx.quadraticCurveTo(20.2, -2.8, 21.6, -6.8);
    ctx.closePath();
    ctx.fillStyle = H.capsule; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 0.55;
    ctx.beginPath(); ctx.moveTo(22.6, -5.4);
    ctx.quadraticCurveTo(26.6, -7.2, 30.6, -6.4); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,0.20)"; ctx.lineWidth = 0.45;
    ctx.beginPath(); ctx.moveTo(22.4, 0.2);
    ctx.quadraticCurveTo(26.6, -0.8, 31.2, -1.5); ctx.stroke();
  }

  function face(ctx, H) {
    const g = ctx.createLinearGradient(48, -3.5, 49, 3.5);
    g.addColorStop(0, H.face[0]); g.addColorStop(1, H.face[1]);
    ctx.beginPath();
    ctx.moveTo(46.5, -2.4);
    ctx.quadraticCurveTo(54.5, -3.7, 62.0, -2.7);
    ctx.quadraticCurveTo(64.2, -1.2, 62.5, 1.2);
    ctx.quadraticCurveTo(55.5, 2.9, 49.0, 2.5);
    ctx.quadraticCurveTo(45.9, 0.8, 46.5, -2.4);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "rgba(30,40,16,0.18)"; ctx.lineWidth = 0.45; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(58.6, 1.7, 2.7, 0.9, 0.10, 0, TAU);
    ctx.fillStyle = H.clypeus; ctx.fill();
    ctx.beginPath(); ctx.ellipse(58.9, 2.9, 1.8, 0.6, 0.08, 0, TAU);
    ctx.fillStyle = H.labrum; ctx.fill();
    ctx.strokeStyle = H.antenna; ctx.lineWidth = 0.35; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(61.8, -0.5); ctx.lineTo(65.8, -2.4);
    ctx.moveTo(62.4, 0.3); ctx.lineTo(66.3, -1.3);
    ctx.stroke();
  }

  function head(ctx, zoom, s, view) {
    const H = s.head, ex = window.Eyes.geom(H);
    view = view || {};
    neck(ctx, H);
    ctx.save();
    ctx.translate(PIVOT[0], PIVOT[1]);
    ctx.rotate(view.tilt || 0);
    ctx.translate(-PIVOT[0], -PIVOT[1]);

    // Occiput: only a small dark patch at the back, not a ring around the eye.
    const c = ex.near;
    ctx.beginPath(); ctx.ellipse(c.cx - 12.8, c.cy + 9.1, 7.4, 8.2, -0.12, 0, TAU);
    ctx.fillStyle = H.capsule; ctx.fill();

    window.Eyes.draw(ctx, zoom, H, ex, view);
    face(ctx, H);
    ctx.restore();
  }

  window.Body.head = head;
})();
