/* Wings seen from above (Anax-like): narrow petiole-like root, straight costa, a rounded anal lobe on the hindwing, veins, mesh of cross-veins. */
(function () {
  "use strict";
  const { rng, TAU } = window.Util;
  // Smooth chord profile: rises from a narrow root to cmax at p, then closes to a rounded tip.
  const chord = (u, root, cmax, p) => (u < p
    ? root + (cmax - root) * Math.sin((Math.PI / 2) * (u / p))
    : cmax * Math.sqrt(Math.max(0, 1 - Math.pow((u - p) / (1 - p), 3))));
  const VEINS = [0.12, 0.25, 0.45, 0.7, 0.88]; // chord fractions of the longitudinal veins (0 = costa)
  const N = 64;

  const SHAPE = {
    // Forewing: narrow root, near-straight costa, max chord ~1/5 of length, rounded tip.
    fore: {
      len: 200, sweep: -0.1, root: [14, -96],
      lead: (u) => 0.12 * chord(u, 9, 40, 0.42),
      trail: (u) => 0.88 * chord(u, 9, 40, 0.42),
      ptero: [0.84, 0.92]
    },
    // Hindwing: broader, with a large rounded anal lobe bulging back toward the abdomen.
    hind: {
      len: 188, sweep: 0.08, root: [12, -70],
      lead: (u) => 0.1 * chord(u, 12, 46, 0.35),
      trail: (u) => 0.9 * chord(u, 12, 46, 0.35) + 22 * Math.exp(-Math.pow((u - 0.13) / 0.09, 2)),
      ptero: [0.84, 0.91]
    }
  };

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
    const amber = [bx, by, 0.14 * sh.len]; // root point and radius of the amber flush
    const veins = [];
    for (const f of VEINS) {
      for (let i = 0; i < N; i++) {
        const a = at(i / N, f), b = at((i + 1) / N, f);
        veins.push([a[0], a[1], b[0], b[1]]);
      }
    }
    // Mesh of cross-veins; cells get larger toward the trailing edge.
    const rows = [0, ...VEINS, 1];
    const r = rng(side * 31 + (kind === "fore" ? 7 : 13));
    const cross = [];
    for (let i = 0; i + 1 < rows.length; i++) {
      const f = (rows[i] + rows[i + 1]) / 2, step = 0.02 + 0.03 * f;
      for (let u = 0.04; u < 0.97; u += step) {
        const j = (r() - 0.5) * step * 0.4;
        const a = at(u + j, rows[i]), b = at(u + j, rows[i + 1]);
        cross.push([a[0], a[1], b[0], b[1]]);
      }
    }
    // Small triangle cell near the base, between costa and radius.
    const tri = [at(0.06, 0.02), at(0.17, 0.12), at(0.08, 0.2)];
    const ptero = sh.ptero ? [at(sh.ptero[0], 0), at(sh.ptero[1], 0), at(sh.ptero[1], 0.07), at(sh.ptero[0], 0.07)] : null;
    const xs = outline.map((p) => p[0]), ys = outline.map((p) => p[1]);
    const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    return {
      outline, amber, veins, cross, tri, ptero, box,
      costa: outline.slice(0, N + 1),
      nodus: at(0.45, 0)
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

  function draw(ctx, w, v) {
    const b = w.box;
    if (b[2] < v.left || b[0] > v.right || b[3] < v.top || b[1] > v.bottom) return;
    const px = 1 / v.scale; // one CSS pixel in world units
    path(ctx, w.outline, true);
    ctx.fillStyle = "rgba(230,245,250,0.1)"; ctx.fill();
    // Faint amber flush fading out from the root, clipped to the wing.
    const [ax, ay, ar] = w.amber, g = ctx.createRadialGradient(ax, ay, 0, ax, ay, ar);
    g.addColorStop(0, "rgba(220,150,50,0.32)"); g.addColorStop(1, "rgba(220,150,50,0)");
    ctx.save(); path(ctx, w.outline, true); ctx.clip();
    ctx.fillStyle = g; ctx.fillRect(ax - ar, ay - ar, 2 * ar, 2 * ar); ctx.restore();
    // Cells smaller than ~3 px are left out so the wing stays clear.
    ctx.strokeStyle = "rgba(70,74,70,0.35)"; ctx.lineWidth = px * 0.5;
    strokeSegs(ctx, w.cross, v, 3);
    ctx.strokeStyle = "rgba(60,62,60,0.55)"; ctx.lineWidth = px * 0.8;
    strokeSegs(ctx, w.veins, v, 0);
    path(ctx, w.tri, true);
    ctx.fillStyle = "rgba(120,96,50,0.25)"; ctx.fill();
    ctx.strokeStyle = "rgba(60,56,40,0.6)"; ctx.lineWidth = px * 0.7; ctx.stroke();
    ctx.strokeStyle = "rgba(70,56,30,0.7)"; ctx.lineWidth = px * 1.6;
    path(ctx, w.costa, false); ctx.stroke();
    if (w.ptero) {
      path(ctx, w.ptero, true);
      ctx.fillStyle = "rgba(176,132,62,0.9)"; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(w.nodus[0], w.nodus[1], px * 2, 0, TAU);
    ctx.fillStyle = "#3b3a36"; ctx.fill();
    path(ctx, w.outline, true);
    ctx.strokeStyle = "rgba(60,64,60,0.5)"; ctx.lineWidth = px * 0.9; ctx.stroke();
  }

  window.TopWings = { build, draw };
})();
