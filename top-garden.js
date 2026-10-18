/* Garden seen from above: muted lawn, grass blades, leaves, a few flowers and a stone path. Built once, culled per draw. */
(function () {
  "use strict";
  const { rng, visible, TAU } = window.Util;
  const W = 1600, H = 1100;
  const LAWN = ["#6b8a4d", "#7c9657", "#5d7b44", "#8a9e66", "#637f48"];
  const BLADE = ["#4d6a36", "#607f47", "#7a9759", "#41592e"];
  const LEAF = ["#5b7840", "#6d8a4e", "#4a6434"];
  const LAV = ["#8b7fb8", "#9d90c4", "#7a6fa5"];
  const STONE = ["#b9b3a1", "#aaa493", "#c7c1af"];
  const DAISY = "#eee9d8", DISC = "#d9b04c", POPPY = "#b0493f", POPPY_CORE = "#2b1d19";

  // Centre line of the stone path.
  const pathY = (x) => 600 + 90 * Math.sin(x / 260) + 15 * Math.sin(x / 70);

  function create(seed) {
    const r = rng(seed);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const many = (n, f) => Array.from({ length: n }, f);
    const x = () => r() * W, y = () => r() * H;
    const g = {};
    g.patches = many(260, () => {
      const rx = 30 + r() * 90;
      return { x: x(), y: y(), rx, ry: rx * (0.5 + r() * 0.4), c: pick(LAWN), a: 0.12 + r() * 0.14 };
    });
    // Blades are stored per colour as [x, y, dx, length].
    g.blades = BLADE.map(() => []);
    for (let i = 0; i < 9000; i++) {
      g.blades[Math.floor(r() * BLADE.length)].push([x(), y(), (r() - 0.5) * 4, 3 + r() * 4]);
    }
    g.leaves = many(70, () => ({ x: x(), y: y(), a: r() * Math.PI, L: 16 + r() * 18, c: pick(LEAF) }));
    g.daisies = many(26, () => ({ x: x(), y: y() }));
    g.poppies = many(14, () => ({ x: x(), y: y() }));
    g.lavender = many(10, () => ({
      x: x(), y: y(),
      spikes: many(12, () => ({ dx: (r() - 0.5) * 14, dy: (r() - 0.5) * 12, a: r() * Math.PI, c: pick(LAV) }))
    }));
    // Staggered two-row stone path.
    g.stones = [];
    for (let sx = -30, k = 0; sx < W + 30; sx += 34, k++) {
      const off = k % 2 ? 8.5 : -8.5;
      g.stones.push({
        x: sx + (r() - 0.5) * 6, y: pathY(sx) + off + (r() - 0.5) * 3,
        rx: 13 + r() * 3, ry: 8.5 + r() * 2, a: (r() - 0.5) * 0.4, c: pick(STONE)
      });
    }
    return g;
  }

  function drawPatches(ctx, g, v) {
    for (const p of g.patches) {
      if (!visible(v, p.x, p.y, p.rx, p.rx)) continue;
      ctx.globalAlpha = p.a; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawBlades(ctx, g, v, lw) {
    g.blades.forEach((list, k) => {
      ctx.beginPath();
      for (const [bx, by, dx, len] of list) {
        if (!visible(v, bx, by, 8, 8)) continue;
        ctx.moveTo(bx, by); ctx.lineTo(bx + dx, by - len);
      }
      ctx.strokeStyle = BLADE[k]; ctx.lineWidth = lw * 1.6; ctx.stroke();
    });
  }

  function drawLeaves(ctx, g, v, lw) {
    for (const l of g.leaves) {
      if (!visible(v, l.x, l.y, l.L, l.L)) continue;
      const c = Math.cos(l.a), s = Math.sin(l.a), h = l.L * 0.46;
      ctx.beginPath(); ctx.ellipse(l.x, l.y, l.L / 2, l.L * 0.24, l.a, 0, TAU);
      ctx.fillStyle = l.c; ctx.fill();
      ctx.strokeStyle = "rgba(30,44,20,0.5)"; ctx.lineWidth = lw; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(l.x - c * h, l.y - s * h); ctx.lineTo(l.x + c * h, l.y + s * h);
      ctx.stroke();
    }
  }

  function drawFlowers(ctx, g, v) {
    for (const d of g.daisies) {
      if (!visible(v, d.x, d.y, 8, 8)) continue;
      ctx.beginPath();
      for (let k = 0; k < 9; k++) {
        const a = (k * TAU) / 9;
        const px = d.x + Math.cos(a) * 4.4, py = d.y + Math.sin(a) * 4.4;
        ctx.moveTo(px + 2.3 * Math.cos(a), py + 2.3 * Math.sin(a));
        ctx.ellipse(px, py, 2.3, 1.2, a, 0, TAU);
      }
      ctx.fillStyle = DAISY; ctx.fill();
      ctx.beginPath(); ctx.arc(d.x, d.y, 1.8, 0, TAU); ctx.fillStyle = DISC; ctx.fill();
    }
    for (const p of g.poppies) {
      if (!visible(v, p.x, p.y, 8, 8)) continue;
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = (k * TAU) / 4, px = p.x + Math.cos(a) * 3.2, py = p.y + Math.sin(a) * 3.2;
        ctx.moveTo(px + 3.4, py); ctx.arc(px, py, 3.4, 0, TAU);
      }
      ctx.fillStyle = POPPY; ctx.fill();
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.3, 0, TAU); ctx.fillStyle = POPPY_CORE; ctx.fill();
    }
    for (const c of g.lavender) {
      if (!visible(v, c.x, c.y, 10, 10)) continue;
      for (const sp of c.spikes) {
        ctx.beginPath(); ctx.ellipse(c.x + sp.dx, c.y + sp.dy, 0.9, 2.8, sp.a, 0, TAU);
        ctx.fillStyle = sp.c; ctx.fill();
      }
    }
  }

  function drawStones(ctx, g, v, lw) {
    for (const s of g.stones) {
      if (!visible(v, s.x, s.y, 16, 16)) continue;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, s.rx, s.ry, s.a, 0, TAU);
      ctx.fillStyle = s.c; ctx.fill();
      ctx.strokeStyle = "rgba(60,56,44,0.4)"; ctx.lineWidth = lw * 1.2; ctx.stroke();
    }
  }

  function draw(ctx, g, v) {
    const lw = 1 / v.scale; // one CSS pixel in world units
    ctx.fillStyle = "#6e8c4f";
    ctx.fillRect(0, 0, W, H);
    drawPatches(ctx, g, v);
    drawBlades(ctx, g, v, lw);
    drawLeaves(ctx, g, v, lw);
    drawFlowers(ctx, g, v);
    drawStones(ctx, g, v, lw);
  }

  window.TopGarden = { create, draw };
})();
