/* Wings: clear, finely veined dragonfly wings with a faint rainbow sheen. */
(function () {
  "use strict";
  const { TAU } = window.Util;

  // Local wing space: u runs from the root (0) to the tip (L); v is positive
  // toward the trailing edge and negative toward the leading edge.
  // Leading-edge shape: k = where the straight edge ends (fraction of L),
  // w = its height (fraction of W), then the curve's control and end points.
  const SHAPE = {
    fore: { k: 0.86, w: 0.52, cx: 0.99, cy: 0.34, ex: 1, ey: -0.02 },
    broad: { k: 0.82, w: 0.50, cx: 0.97, cy: 0.34, ex: 0.97, ey: 0 }
  };
  const edgeOf = (broad) => SHAPE[broad ? "broad" : "fore"];

  // The straight-ish leading edge from the root to the wing's upper corner.
  function leadingEdge(ctx, L, W, broad) {
    const E = edgeOf(broad);
    ctx.lineTo(L * E.k, -W * E.w);
    ctx.quadraticCurveTo(L * E.cx, -W * E.cy, L * E.ex, W * E.ey);
  }

  function path(ctx, L, W, broad) {
    ctx.beginPath(); ctx.moveTo(0, 0);
    leadingEdge(ctx, L, W, broad);
    if (broad) {
      // Hindwing: broad rounded anal area close to the root.
      ctx.bezierCurveTo(L * 0.90, W * 0.30, L * 0.64, W * 0.62, L * 0.36, W * 0.74);
      ctx.bezierCurveTo(L * 0.22, W * 0.94, L * 0.06, W * 0.72, 0, 0);
    } else {
      // Forewing: narrower, with a long straight leading edge.
      ctx.bezierCurveTo(L * 0.84, W * 0.28, L * 0.46, W * 0.48, 0, 0);
    }
    ctx.closePath();
  }

  // Approximate trailing-edge offset in W units, used to place the veins.
  function trail(u, broad) {
    return broad
      ? 0.86 * Math.sin(Math.PI * Math.pow(u, 0.62)) * (1 - 0.10 * u)
      : 0.48 * Math.sin(Math.PI * Math.pow(u, 0.85));
  }

  // Point on the leading edge, used to lay the pterostigma along it.
  function leadPoint(u, L, W, broad) {
    const E = edgeOf(broad);
    if (u <= E.k) return [L * u, -W * E.w * (u / E.k)];
    const t = (u - E.k) / (1 - E.k), a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    const x0 = L * E.k, y0 = -W * E.w;
    const x1 = L * E.cx, y1 = -W * E.cy;
    const x2 = L * E.ex, y2 = W * E.ey;
    return [a * x0 + b * x1 + c * x2, a * y0 + b * y1 + c * y2];
  }

  function draw(ctx, L, W, o) {
    const broad = !!o.broad, a = o.alpha, E = edgeOf(broad), P = o.pal;

    if (o.ghost) {
      path(ctx, L, W, broad);
      ctx.fillStyle = `rgba(242,250,246,${a * 0.55})`;
      ctx.fill();
      return;
    }

    // Clear membrane: neutral, with amber only at the extreme root.
    path(ctx, L, W, broad);
    const g = ctx.createLinearGradient(0, 0, L, 0);
    g.addColorStop(0.00, `rgba(222,190,130,${a * 0.40})`);
    g.addColorStop(0.08, `rgba(236,238,228,${a * 0.32})`);
    g.addColorStop(0.45, `rgba(244,250,246,${a * 0.25})`);
    g.addColorStop(1.00, `rgba(240,248,244,${a * 0.19})`);
    ctx.fillStyle = g;
    ctx.fill();

    ctx.strokeStyle = `rgba(44,50,36,${o.near ? 0.65 : 0.36})`;
    ctx.lineWidth = o.near ? 0.9 : 0.55;
    ctx.stroke();

    ctx.save();
    path(ctx, L, W, broad);
    ctx.clip();

    // Amber at the extreme root (species-dependent).
    if (P.rootAmber) {
      const c = P.rootAmber, bg = ctx.createLinearGradient(0, 0, L * 0.09, 0);
      bg.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a * c[3]})`);
      bg.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      ctx.fillStyle = bg;
      ctx.fillRect(-2, -W * 1.2, L * 0.10, W * 2.4);
    }
    if (broad && P.hindAmber) {
      const c = P.hindAmber, hg = ctx.createLinearGradient(0, 0, L * 0.055, 0);
      hg.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a * c[3]})`);
      hg.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      ctx.fillStyle = hg;
      ctx.fillRect(-2, -W * 1.2, L * 0.07, W * 2.4);
    }

    // Very fine longitudinal veins, radiating from the root.
    ctx.strokeStyle = `rgba(40,45,32,${o.near ? 0.52 : 0.30})`;
    ctx.lineWidth = o.near ? 0.5 : 0.32;
    for (let i = 1; i <= 10; i++) {
      const u = 0.10 + 0.86 * (i / 11);
      const v = W * trail(u, broad) * 0.94;
      ctx.beginPath(); ctx.moveTo(L * 0.02, W * 0.01);
      ctx.quadraticCurveTo(L * u * 0.55, v * 0.52, L * u, v);
      ctx.stroke();
    }
    if (broad) {
      // Anal fan in the rounded hindwing base.
      for (let i = 0; i < 3; i++) {
        const u = 0.06 + 0.07 * i;
        const v = W * 0.86 * Math.sin(Math.PI * 0.5 * Math.min(1, u / 0.28));
        ctx.beginPath(); ctx.moveTo(L * 0.01, W * 0.02);
        ctx.quadraticCurveTo(L * u * 0.55, v * 0.58, L * u, v);
        ctx.stroke();
      }
    }

    // Costal vein along the leading edge.
    ctx.strokeStyle = `rgba(36,40,28,${o.near ? 0.62 : 0.36})`;
    ctx.lineWidth = o.near ? 0.75 : 0.45;
    ctx.beginPath(); ctx.moveTo(0, 0);
    leadingEdge(ctx, L, W, broad);
    ctx.stroke();

    // Cross veins: short angled cells, denser as the camera moves in.
    const n = o.detail ? 22 : 12, rows = o.detail ? 3 : 2;
    ctx.strokeStyle = `rgba(44,48,34,${o.near ? 0.40 : 0.24})`;
    ctx.lineWidth = o.near ? 0.36 : 0.24;
    for (let i = 1; i <= n; i++) {
      const u = 0.10 + 0.82 * (i / (n + 1)), x = L * u;
      const lead = -W * E.w * (u / E.k);
      const tr = W * trail(u, broad);
      for (let k = 1; k <= rows; k++) {
        const v = lead + (tr - lead) * (k / (rows + 1));
        ctx.beginPath(); ctx.moveTo(x - L * 0.012, v);
        ctx.lineTo(x + L * 0.012, v + W * 0.09);
        ctx.stroke();
      }
    }

    // Faint, angle-shifting rainbow sheen: no overall tint.
    const s = o.sheen;
    const sg = ctx.createLinearGradient(L * (s - 0.26), -W, L * (s + 0.20), W);
    sg.addColorStop(0, "rgba(255,255,255,0)");
    sg.addColorStop(0.38, `rgba(120,225,255,${0.03 + a * 0.07})`);
    sg.addColorStop(0.52, `rgba(205,165,255,${0.025 + a * 0.06})`);
    sg.addColorStop(0.66, `rgba(255,210,150,${0.02 + a * 0.05})`);
    sg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = sg;
    ctx.fillRect(-2, -W * 1.1, L * 1.05, W * 2.2);
    ctx.restore();

    // Pterostigma near each tip, sized and coloured per species.
    const u1 = P.stigmaSize[0], u2 = P.stigmaSize[1], thick = P.stigmaSize[2];
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const p = leadPoint(u1 + (u2 - u1) * (i / 8), L, W, broad);
      if (i === 0) ctx.moveTo(p[0], p[1] + 0.3); else ctx.lineTo(p[0], p[1] + 0.3);
    }
    for (let i = 8; i >= 0; i--) {
      const p = leadPoint(u1 + (u2 - u1) * (i / 8), L, W, broad);
      ctx.lineTo(p[0], p[1] + thick);
    }
    ctx.closePath();
    ctx.fillStyle = o.near ? P.stigma[0] : P.stigma[1];
    ctx.fill();
    ctx.strokeStyle = P.stigmaEdge;
    ctx.lineWidth = 0.35;
    ctx.stroke();

    // Nodus: the small kink about halfway along the leading edge.
    ctx.beginPath();
    ctx.arc(L * 0.52, -W * (broad ? 0.317 : 0.314), o.near ? 0.85 : 0.6, 0, TAU);
    ctx.fillStyle = "rgba(46,50,34,0.65)";
    ctx.fill();

    // Hinge knob where the membrane meets the thorax.
    ctx.beginPath();
    ctx.arc(0, 0, o.near ? 1.3 : 0.9, 0, TAU);
    ctx.fillStyle = "rgba(24,40,16,0.65)";
    ctx.fill();
  }

  window.Wings = { draw };
})();
