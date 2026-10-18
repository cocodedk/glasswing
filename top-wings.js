/* Wings seen from above: outline, longitudinal veins, cross-veins, nodus, pterostigma and amber base. */
(function () {
  "use strict";
  const { rng, TAU } = window.Util;
  const bump = (u, c, w) => Math.exp(-((u - c) * (u - c)) / (2 * w * w));
  const taper = (u) => Math.pow(Math.max(0, 1 - u), 0.45);
  // Fractions across the chord (0 = leading edge, 1 = trailing edge).
  const VEINS = [0.08, 0.2, 0.36, 0.52, 0.68, 0.84];
  const SHAPE = {
    // Span is about 1.5x body length; forewing chord is about 1/5 of its length.
    fore: {
      len: 200, sweep: -0.13, root: [22, -102],
      lead: (u) => (3 + 15 * bump(u, 0.42, 0.3)) * taper(u),
      trail: (u) => (2 + 8 * bump(u, 0.5, 0.3)) * taper(u)
    },
    hind: {
      len: 194, sweep: 0.07, root: [20, -74],
      lead: (u) => (3 + 16 * bump(u, 0.36, 0.28)) * taper(u),
      trail: (u) => (5 + 12 * bump(u, 0.5, 0.3) + 5 * bump(u, 0.06, 0.07)) * taper(u)
    }
  };
  const N = 48, M = 56;

  // Builds one wing. side is +1 (right) or -1 (left); kind is "fore" or "hind".
  function build(side, kind, ox, oy) {
    const sh = SHAPE[kind], s = side;
    const dir = [s * Math.cos(sh.sweep), Math.sin(sh.sweep)];
    const perp = [-dir[1], dir[0]];
    const bx = ox + s * sh.root[0], by = oy + sh.root[1];
    // Point at span fraction u and chord fraction f; the leading edge faces the head.
    const at = (u, f) => {
      const o = s * (-(1 - f) * sh.lead(u) + f * sh.trail(u));
      const d = u * sh.len;
      return [bx + d * dir[0] + o * perp[0], by + d * dir[1] + o * perp[1]];
    };
    const outline = [];
    for (let i = 0; i <= N; i++) outline.push(at(i / N, 0));
    for (let i = N; i >= 0; i--) outline.push(at(i / N, 1));
    const amber = [];
    for (let i = 0; i <= 12; i++) amber.push(at(0.22 * i / 12, 0));
    for (let i = 12; i >= 0; i--) amber.push(at(0.22 * i / 12, 1));
    const ptero = [at(0.9, 0), at(0.97, 0), at(0.97, 0.07), at(0.9, 0.07)];

    const veins = [];
    for (const f of VEINS) {
      for (let i = 0; i < N; i++) {
        const a = at(i / N, f), b = at((i + 1) / N, f);
        veins.push([a[0], a[1], b[0], b[1]]);
      }
    }
    const rows = [0, ...VEINS, 1];
    const r = rng(side * 31 + (kind === "fore" ? 7 : 13));
    const clampU = (u) => Math.min(1, Math.max(0, u));
    const cross = [];
    for (let k = 0; k < M; k++) {
      const u = (k + 0.5) / M;
      for (let i = 0; i + 1 < rows.length; i++) {
        if (i > 0 && r() < 0.12) continue; // thin the cells, keep the costal row dense
        const a = at(clampU(u + (r() - 0.5) / M), rows[i]);
        const b = at(clampU(u + (r() - 0.5) / M), rows[i + 1]);
        cross.push([a[0], a[1], b[0], b[1]]);
      }
    }
    const xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]);
    const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    return {
      outline, amber, ptero, veins, cross, box,
      costa: outline.slice(0, N + 1),
      nodus: at(0.5, 0.02)
    };
  }

  function path(ctx, pts, close) {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    if (close) ctx.closePath();
  }

  const onScreen = (v, q) =>
    Math.max(q[0], q[2]) >= v.left && Math.min(q[0], q[2]) <= v.right &&
    Math.max(q[1], q[3]) >= v.top && Math.min(q[1], q[3]) <= v.bottom;

  // Strokes segments on screen; segments shorter than minPx CSS pixels are skipped.
  function strokeSegs(ctx, segs, v, minPx) {
    ctx.beginPath();
    for (const q of segs) {
      if (!onScreen(v, q)) continue;
      if (Math.hypot(q[2] - q[0], q[3] - q[1]) * v.scale < minPx) continue;
      ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]);
    }
    ctx.stroke();
  }

  function silhouette(ctx, w, color) {
    path(ctx, w.outline, true);
    ctx.fillStyle = color; ctx.fill();
  }

  function draw(ctx, w, v) {
    const b = w.box;
    if (b[2] < v.left || b[0] > v.right || b[3] < v.top || b[1] > v.bottom) return;
    const px = 1 / v.scale; // one CSS pixel in world units
    path(ctx, w.outline, true);
    ctx.fillStyle = "rgba(230,245,250,0.1)"; ctx.fill();
    path(ctx, w.amber, true);
    ctx.fillStyle = "rgba(230,160,50,0.2)"; ctx.fill();
    // Cells smaller than ~3 px are left out so the wing stays clear.
    ctx.strokeStyle = "rgba(70,74,70,0.35)"; ctx.lineWidth = px * 0.5;
    strokeSegs(ctx, w.cross, v, 3);
    ctx.strokeStyle = "rgba(60,62,60,0.55)"; ctx.lineWidth = px * 0.8;
    strokeSegs(ctx, w.veins, v, 0);
    ctx.strokeStyle = "rgba(70,56,30,0.7)"; ctx.lineWidth = px * 1.6;
    path(ctx, w.costa, false); ctx.stroke();
    path(ctx, w.ptero, true);
    ctx.fillStyle = "rgba(176,132,62,0.9)"; ctx.fill();
    ctx.beginPath(); ctx.arc(w.nodus[0], w.nodus[1], px * 2, 0, TAU);
    ctx.fillStyle = "#3b3a36"; ctx.fill();
    path(ctx, w.outline, true);
    ctx.strokeStyle = "rgba(60,64,60,0.5)"; ctx.lineWidth = px * 0.9; ctx.stroke();
  }

  window.TopWings = { build, draw, silhouette };
})();
