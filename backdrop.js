/* Backdrop: sky, light, distant trees and the hedge line. */
(function () {
  "use strict";
  const TAU = Math.PI * 2, HORIZON = 740;
  const addStops = (g, stops) => stops.forEach((s) => g.addColorStop(s[0], s[1]));

  function create(rand) {
    const trees = [
      { x: 120, y: HORIZON, r: 108, tone: 0.2 },
      { x: 1990, y: HORIZON, r: 132, tone: 0.5 },
      { x: 2380, y: HORIZON, r: 86, tone: 0.7 },
      { x: 760, y: HORIZON, r: 96, tone: 0.3 },
      { x: 1520, y: HORIZON, r: 118, tone: 0.6 },
      { x: -430, y: HORIZON, r: 150, tone: 0.35 }
    ];
    const thicket = [], bushes = [], distant = [];
    for (let x = -520; x < 2720; x += 62 + rand() * 92) {
      const rx = 55 + rand() * 110, ry = rx * (0.8 + rand() * 1.2);
      const clusters = [];
      for (let i = 0; i < 6; i++) clusters.push({
        dx: (rand() - 0.5) * 1.5, dy: (rand() - 0.5) * 1.1,
        r: 0.16 + rand() * 0.24, tone: rand()
      });
      const tone = rand();
      thicket.push({
        x, y: HORIZON - ry * (0.45 + rand() * 0.3), rx, ry, clusters,
        hue: 112 + tone * 22, sat: 15 + tone * 10, lit: 34 + tone * 9
      });
    }
    for (let x = -760; x < 2760; x += 24 + rand() * 34) {
      bushes.push({ x, rx: 26 + rand() * 42, ry: 20 + rand() * 30, tone: rand() });
    }
    for (let i = 0; i < 70; i++) {
      distant.push({ x: -700 + rand() * 3400, h: 6 + rand() * 18, phase: rand() * TAU });
    }

    let sky = null, sun = null, ground = null;

    function gradients(ctx) {
      if (sky) return;
      sky = ctx.createLinearGradient(0, -1000, 0, HORIZON);
      addStops(sky, [[0, "#9cc8d7"], [0.42, "#c9e0da"], [0.76, "#e8eccd"], [1, "#f7edc7"]]);
      sun = ctx.createRadialGradient(1680, 240, 10, 1680, 240, 760);
      addStops(sun, [[0, "rgba(255,250,222,0.9)"], [0.28, "rgba(255,243,199,0.38)"],
        [1, "rgba(255,240,190,0)"]]);
      ground = ctx.createLinearGradient(0, HORIZON, 0, 1500);
      addStops(ground, [[0, "#b6c98d"], [0.22, "#84aa6c"], [0.62, "#527f50"], [1, "#345d3d"]]);
      for (const t of thicket) {
        t.grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        t.grad.addColorStop(0, `hsla(${t.hue},${t.sat}%,${t.lit}%,0.28)`);
        t.grad.addColorStop(0.55, `hsla(${t.hue},${t.sat}%,${t.lit}%,0.12)`);
        t.grad.addColorStop(1, `hsla(${t.hue},${t.sat}%,${t.lit}%,0)`);
        t.leaf = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        t.leaf.addColorStop(0, `hsla(${t.hue + 6},${t.sat}%,${t.lit + 7}%,0.18)`);
        t.leaf.addColorStop(1, `hsla(${t.hue + 6},${t.sat}%,${t.lit + 7}%,0)`);
      }
    }

    function visible(view, x, y, padX, padY) {
      return x > view.left - padX && x < view.right + padX &&
             y > view.top - padY && y < view.bottom + padY;
    }

    function drawTrees(ctx, view) {
      for (const tr of trees) {
        if (!visible(view, tr.x, tr.y, tr.r + 80, tr.r + 320)) continue;
        ctx.fillStyle = "rgba(88,108,84,0.5)";
        ctx.fillRect(tr.x - tr.r * 0.07, tr.y - tr.r * 0.95, tr.r * 0.14, tr.r * 0.95);
        const blobs = [[-0.45, 0.95, 0.62], [0.05, 1.15, 0.78], [0.45, 0.9, 0.58], [0, 0.75, 0.6]];
        for (const b of blobs) {
          ctx.beginPath();
          ctx.ellipse(tr.x + b[0] * tr.r, tr.y - b[1] * tr.r, b[2] * tr.r, b[2] * tr.r * 0.8, 0, 0, TAU);
          ctx.fillStyle = `rgba(94,120,92,${0.34 + tr.tone * 0.1})`;
          ctx.fill();
        }
      }
    }

    function drawThicket(ctx, view) {
      for (const t of thicket) {
        if (!visible(view, t.x, t.y, t.rx + 80, t.ry + 80)) continue;
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.scale(t.rx, t.ry);
        ctx.fillStyle = t.grad;
        ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
        for (const c of t.clusters) {
          ctx.save();
          ctx.translate(c.dx, c.dy);
          ctx.scale(c.r, c.r);
          ctx.fillStyle = t.leaf;
          ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
    }

    function draw(ctx, view) {
      gradients(ctx);
      const w = view.right - view.left + 700, h = HORIZON - view.top + 320;
      ctx.fillStyle = sky;
      ctx.fillRect(view.left - 350, view.top - 320, w, h);
      ctx.fillStyle = sun;
      ctx.fillRect(view.left - 350, view.top - 320, w, h);

      drawTrees(ctx, view);
      drawThicket(ctx, view);

      for (const b of bushes) {
        if (!visible(view, b.x, HORIZON, b.rx + 10, 80)) continue;
        ctx.beginPath(); ctx.ellipse(b.x, HORIZON + 4, b.rx, b.ry, 0, Math.PI, TAU);
        ctx.fillStyle = `hsl(${104 + b.tone * 18}, ${24 + b.tone * 12}%, ${28 + b.tone * 8}%)`;
        ctx.fill();
      }

      ctx.fillStyle = ground;
      ctx.fillRect(view.left - 350, HORIZON + 2, w, view.bottom - HORIZON + 320);

      ctx.strokeStyle = "rgba(46,78,48,0.35)"; ctx.lineWidth = 1;
      for (const g of distant) {
        if (!visible(view, g.x, HORIZON, 30, 40)) continue;
        ctx.beginPath(); ctx.moveTo(g.x, HORIZON + 3);
        ctx.quadraticCurveTo(g.x + 3, HORIZON - g.h * 0.5,
          g.x + 7 + Math.sin(g.phase) * 3, HORIZON - g.h);
        ctx.stroke();
      }
    }

    return { draw };
  }

  window.Backdrop = { create };
})();
