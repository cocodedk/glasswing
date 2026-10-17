/* Eyes: huge domed compound eyes, holoptic seam, facets and pseudopupil. */
(function () {
  "use strict";
  const { TAU, clamp } = window.Util;

  const EYE_C = { x: 48.8, y: -15.6 };

  function geom(H) {
    const e = H.eye;
    const near = { cx: EYE_C.x, cy: EYE_C.y, rx: e.rx, ry: e.ry, rot: e.rot, egg: 0.09 };
    const far = {
      cx: near.cx - 3.4, cy: near.cy - 4.0,
      rx: e.rx + 0.1, ry: e.ry + 0.1, rot: e.rot - 0.02, egg: 0.09
    };
    return { near, far };
  }

  // Closed egg outline, added to the current path in eye-local coordinates.
  function addEye(ctx, e) {
    const fx = e.rx * (1 - e.egg), bx = e.rx * (1 + e.egg), ry = e.ry;
    ctx.save(); ctx.translate(e.cx, e.cy); ctx.rotate(e.rot);
    ctx.moveTo(fx, 0);
    ctx.bezierCurveTo(fx, -0.552 * ry, 0.552 * fx, -ry, 0, -ry);
    ctx.bezierCurveTo(-0.552 * bx, -ry, -bx, -0.552 * ry, -bx, 0);
    ctx.bezierCurveTo(-bx, 0.552 * ry, -0.552 * bx, ry, 0, ry);
    ctx.bezierCurveTo(0.552 * fx, ry, fx, 0.552 * ry, fx, 0);
    ctx.closePath();
    ctx.restore();
  }

  function cubic(a, b, c, d, t) {
    const u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  }

  // Point on the top rim, t = 0 at the front pole and t = 1 at the back.
  function topPoint(e, t) {
    const fx = e.rx * (1 - e.egg), bx = e.rx * (1 + e.egg), ry = e.ry;
    let x, y;
    if (t < 0.5) {
      const u = t * 2;
      x = cubic(fx, fx, 0.552 * fx, 0, u);
      y = cubic(0, -0.552 * ry, -ry, -ry, u);
    } else {
      const u = (t - 0.5) * 2;
      x = cubic(0, -0.552 * bx, -bx, -bx, u);
      y = cubic(-ry, -ry, -0.552 * ry, 0, u);
    }
    const c = Math.cos(e.rot), s = Math.sin(e.rot);
    return [e.cx + x * c - y * s, e.cy + x * s + y * c];
  }

  function drawEye(ctx, e, colors, edge) {
    ctx.beginPath(); addEye(ctx, e);
    const g = ctx.createLinearGradient(e.cx, e.cy - e.ry, e.cx, e.cy + e.ry);
    const stops = colors.length === 3 ? [0, 0.55, 1] : [0, 0.38, 0.72, 1];
    colors.forEach((c, i) => g.addColorStop(stops[i], c));
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = edge; ctx.lineWidth = 0.65; ctx.stroke();
  }

  function sheen(ctx, e, H) {
    ctx.save(); ctx.beginPath(); addEye(ctx, e); ctx.clip();
    const x = e.cx - e.rx * 0.28, y = e.cy - e.ry * 0.44, r = e.rx * 1.05;
    const g = ctx.createRadialGradient(x, y, 0.6, x, y, r);
    g.addColorStop(0, H.sheen[0]); g.addColorStop(0.52, H.sheen[1]);
    g.addColorStop(1, H.sheen[2]);
    ctx.fillStyle = g;
    ctx.fillRect(e.cx - e.rx - 2, e.cy - e.ry - 2, e.rx * 2 + 4, e.ry * 2 + 4);
    const hx = e.cx - e.rx * 0.36, hy = e.cy - e.ry * 0.44;
    const h = ctx.createRadialGradient(hx, hy, 0.2, hx, hy, 5.2);
    h.addColorStop(0, "rgba(255,255,255,0.20)");
    h.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = h; ctx.beginPath(); ctx.arc(hx, hy, 5.2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function hex(ctx, x, y, r) {
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 6 + i * Math.PI / 3;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // Honeycomb facets fade in only at high zoom.
  function facets(ctx, H, zoom, ex) {
    if (zoom < 2.7) return;
    const fade = clamp((zoom - 2.7) / 1.7, 0, 1);
    const r = 0.70, dx = Math.sqrt(3) * r, dy = 1.5 * r;
    ctx.save();
    ctx.beginPath(); addEye(ctx, ex.far); addEye(ctx, ex.near); ctx.clip();
    ctx.globalAlpha = fade * 0.85;
    ctx.strokeStyle = H.facet; ctx.lineWidth = 0.13;
    ctx.beginPath();
    for (let col = 0, x = 31.5; x < 65.5; col++, x += dx) {
      for (let y = -34.2 + (col & 1 ? dy / 2 : 0); y < 1.2; y += dy) {
        hex(ctx, x, y, r);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  // The dark pseudopupil drifts a little as the eye meets the viewer.
  function pupil(ctx, e, gaze) {
    gaze = gaze || {};
    const px = e.cx - 1.2 + clamp(gaze.x || 0, -1, 1) * e.rx * 0.28;
    const py = e.cy - 1.4 + clamp(gaze.y || 0, -1, 1) * e.ry * 0.24;
    const g = ctx.createRadialGradient(px, py, 0.15, px, py, 2.2);
    g.addColorStop(0, "rgba(5,7,6,0.82)");
    g.addColorStop(0.58, "rgba(5,7,6,0.46)");
    g.addColorStop(1, "rgba(5,7,6,0)");
    ctx.save(); ctx.beginPath(); addEye(ctx, e); ctx.clip();
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(px, py, 2.2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // Width of the cuticle gap between the eyes at rim position t.
  function gapAt(t, contact) {
    const c = clamp(contact, 0, 1), half = c * 0.5;
    const d = Math.abs(t - 0.5);
    if (d <= half) return 0;
    const out = (d - half) / Math.max(0.02, 0.5 - half);
    const maxGap = 0.45 + 0.65 * (1 - c);
    return maxGap * Math.min(1, Math.pow(out, 0.65) * 1.9);
  }

  // A capsule-coloured groove between the eyes, a seam where they meet.
  function seam(ctx, H, e) {
    const N = 64, P = [], Nn = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = topPoint(e, t);
      const q = topPoint(e, Math.min(1, t + 0.008));
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      P.push(p); Nn.push([-dy / L, dx / L]);
    }
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const g = gapAt(i / N, H.eye.contact) + 0.12;
      ctx.lineTo(P[i][0] + Nn[i][0] * g, P[i][1] + Nn[i][1] * g);
    }
    for (let i = N; i >= 0; i--) {
      ctx.lineTo(P[i][0] + Nn[i][0] * 0.12, P[i][1] + Nn[i][1] * 0.12);
    }
    ctx.closePath(); ctx.fillStyle = H.capsule; ctx.fill();

    if (H.eye.contact < 0.04) {
      const p = topPoint(e, 0.5);
      ctx.beginPath(); ctx.arc(p[0] + Nn[32][0] * 0.25, p[1] + Nn[32][1] * 0.25, 0.62, 0, TAU);
      ctx.fillStyle = H.seam; ctx.fill();
      return;
    }
    ctx.beginPath();
    let on = false;
    for (let i = 0; i <= N; i++) {
      if (gapAt(i / N, H.eye.contact) < 0.5) {
        const x = P[i][0] + Nn[i][0] * 0.14, y = P[i][1] + Nn[i][1] * 0.14;
        if (on) ctx.lineTo(x, y); else { ctx.moveTo(x, y); on = true; }
      } else on = false;
    }
    ctx.strokeStyle = H.seam; ctx.lineWidth = 0.75; ctx.lineCap = "round"; ctx.stroke();
  }

  function draw(ctx, zoom, H, ex, view) {
    drawEye(ctx, ex.far, H.far, H.rim);
    drawEye(ctx, ex.near, H.near, H.rim);
    facets(ctx, H, zoom, ex);
    sheen(ctx, ex.near, H);
    pupil(ctx, ex.near, view.gaze);
    seam(ctx, H, ex.near);
  }

  window.Eyes = { geom, draw };
})();
