/* Plants: seeded garden flora drawn with Canvas 2D paths. */
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const disc = (ctx, x, y, r, fill) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill();
  };
  const oval = (ctx, x, y, rx, ry, rot, fill) => {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
    ctx.fillStyle = fill; ctx.fill();
  };
  const sway = (p, t) => Math.sin(t * 0.8 + p.phase) * 5 * p.scale;

  function stem(ctx, p, topX, topY, w) {
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(p.x + p.lean * p.h * 0.3, (p.y + topY) * 0.55, topX, topY);
    ctx.strokeStyle = p.green; ctx.lineWidth = w; ctx.stroke();
  }

  function leaf(ctx, p, x, y, size, angle, fill) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(size * 0.55, -size * 0.5, size, 0);
    ctx.quadraticCurveTo(size * 0.5, size * 0.38, 0, 0);
    ctx.fillStyle = fill || p.green; ctx.fill(); ctx.restore();
  }

  function drawGrass(ctx, p, t) {
    const n = 4 + Math.floor(p.tone * 5);
    ctx.strokeStyle = p.green; ctx.lineWidth = 1.4 * p.scale;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) - 0.5;
      const h = p.h * (0.5 + 0.5 * Math.sin(p.phase + i * 1.7));
      ctx.beginPath(); ctx.moveTo(p.x + f * 9 * p.scale, p.y);
      ctx.quadraticCurveTo(p.x + f * 26 * p.scale + sway(p, t) * 0.4, p.y - h * 0.6,
        p.x + f * 34 * p.scale + p.lean * 26 * p.scale + sway(p, t), p.y - h);
      ctx.stroke();
    }
  }

  function drawDaisy(ctx, p, t, zoom) {
    const s = p.scale;
    const topX = p.x + p.lean * p.h * 0.5 + sway(p, t), topY = p.y - p.h;
    stem(ctx, p, topX, topY, 2 * s);
    leaf(ctx, p, p.x + 2 * s, p.y - p.h * 0.38, 26 * s, -0.45);
    leaf(ctx, p, p.x - 1 * s, p.y - p.h * 0.58, 21 * s, 0.5);
    const petal = p.tone > 0.5 ? "#f8f2dc" : "#f4ecd0";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + p.phase;
      oval(ctx, topX + Math.cos(a) * 11 * s, topY + Math.sin(a) * 11 * s, 11 * s, 4 * s, a, petal);
    }
    disc(ctx, topX, topY, 7 * s, "#e0ad43");
    if (zoom > 2.2) for (let i = 0; i < 16; i++) {
      const a = i * 2.4, r = (1.6 + (i % 4) * 1.5) * s;
      disc(ctx, topX + Math.cos(a) * r, topY + Math.sin(a) * r, 0.7 * s, "rgba(122,82,28,0.55)");
    }
  }

  function drawPoppy(ctx, p, t, zoom) {
    const s = p.scale;
    const topX = p.x + p.lean * p.h * 0.5 + sway(p, t), topY = p.y - p.h;
    stem(ctx, p, topX, topY, 2.1 * s);
    leaf(ctx, p, p.x + 2 * s, p.y - p.h * 0.35, 29 * s, -0.5);
    leaf(ctx, p, p.x - 1 * s, p.y - p.h * 0.6, 23 * s, 0.55);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.4 + p.phase;
      oval(ctx, topX + Math.cos(a) * 9 * s, topY + Math.sin(a) * 9 * s, 17 * s, 13 * s, a,
        i % 2 ? "#d96a50" : "#cf5f49");
    }
    disc(ctx, topX, topY, 6.5 * s, "#3b2a25");
    if (zoom > 2.2) for (let i = 0; i < 14; i++) {
      const a = i * 0.9, r = (7 + (i % 4) * 1.4) * s;
      disc(ctx, topX + Math.cos(a) * r, topY + Math.sin(a) * r, 0.7 * s, "rgba(238,206,150,0.8)");
    }
  }

  function drawLavender(ctx, p, t) {
    const s = p.scale;
    const topX = p.x + p.lean * p.h * 0.5 + sway(p, t), topY = p.y - p.h;
    stem(ctx, p, topX, topY + 24 * s, 1.9 * s);
    leaf(ctx, p, p.x + 1 * s, p.y - p.h * 0.45, 24 * s, -0.45);
    for (let i = 0; i < 18; i++) {
      const f = i / 17, y = topY + f * 60 * s, x = topX + Math.sin(i * 2.1 + p.phase) * 5 * s;
      oval(ctx, x, y, 4.2 * s, 6.8 * s, i % 2 ? 0.5 : -0.5,
        `hsl(${268 + p.tone * 18}, ${32 + f * 14}%, ${54 + f * 8}%)`);
    }
  }

  function drawReed(ctx, p, t, zoom) {
    const s = p.scale;
    const topX = p.x + p.lean * p.h * 0.4 + sway(p, t) * 0.8, topY = p.y - p.h;
    const cx = p.x + p.lean * p.h * 0.25, cy = p.y - p.h * 0.55;
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(cx, cy, topX, topY);
    ctx.strokeStyle = "rgba(116,146,92,0.8)"; ctx.lineWidth = 1.5 * s; ctx.stroke();
    if (zoom > 2.2) {
      ctx.strokeStyle = "rgba(150,178,116,0.55)"; ctx.lineWidth = 0.7 * s;
      for (let i = 1; i < 5; i++) {
        const f = i / 5, u = 1 - f;
        const x = u * u * p.x + 2 * u * f * cx + f * f * topX;
        const y = u * u * p.y + 2 * u * f * cy + f * f * topY;
        ctx.beginPath(); ctx.moveTo(x - 2 * s, y); ctx.lineTo(x + 2 * s, y - 1 * s); ctx.stroke();
      }
    }
    for (let i = 0; i < 4; i++) {
      const f = i / 3 - 0.5, bx = p.x + f * 6 * s, by = p.y - p.h * (0.25 + 0.14 * i);
      ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + f * 30 * s + sway(p, t) * 0.5, by - 22 * s,
        bx + f * 54 * s + sway(p, t), by - 50 * s);
      ctx.strokeStyle = p.green; ctx.lineWidth = 1.1 * s; ctx.stroke();
    }
    ctx.strokeStyle = "rgba(198,192,146,0.72)"; ctx.lineWidth = 0.8 * s;
    for (let i = 0; i < 24; i++) {
      const f = i / 23, y = topY + f * 60 * s;
      const spread = (0.35 + 0.65 * Math.sin(Math.PI * f)) * 15 * s;
      const dir = i % 2 ? 1 : -1;
      ctx.beginPath(); ctx.moveTo(topX, y);
      ctx.quadraticCurveTo(topX + dir * spread * 0.5, y - 3 * s,
        topX + dir * spread, y + 2 * s);
      ctx.stroke();
    }
    oval(ctx, topX, topY - 2 * s, 2.2 * s, 6 * s, 0, "rgba(190,184,134,0.8)");
  }

  function drawTallGrass(ctx, p, t, zoom) {
    const s = p.scale;
    const topX = p.x + p.lean * p.h * 0.45 + sway(p, t), topY = p.y - p.h;
    for (let i = 0; i < 8; i++) {
      const f = i / 7 - 0.5;
      const h = p.h * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p.phase + i * 1.9)));
      const tipX = p.x + f * 40 * s + p.lean * 44 * s + sway(p, t) * (0.5 + Math.abs(f));
      const tipY = p.y - h;
      ctx.beginPath(); ctx.moveTo(p.x + f * 6 * s, p.y);
      ctx.bezierCurveTo(p.x + f * 20 * s, p.y - h * 0.35,
        tipX - f * 14 * s, p.y - h * 0.78, tipX, tipY);
      ctx.strokeStyle = i % 2 ? p.green : p.green2;
      ctx.lineWidth = (0.9 + (i % 3) * 0.35) * s; ctx.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const f = i / 9;
      const a = (i % 2 ? 1 : -1) * (0.25 + 0.5 * Math.sin(i * 2.1 + p.phase));
      oval(ctx, topX + a * 4 * s, topY + 5 * s + f * 30 * s, 2.1 * s, 5.2 * s, a * 0.6,
        `rgba(204,190,128,${0.45 + 0.4 * f})`);
    }
    if (zoom > 2.2) {
      ctx.strokeStyle = "rgba(196,182,120,0.5)"; ctx.lineWidth = 0.5 * s;
      for (let i = 0; i < 12; i++) {
        const y = topY + 6 * s + i * 2.5 * s;
        ctx.beginPath(); ctx.moveTo(topX, y);
        ctx.lineTo(topX + (i % 2 ? 1 : -1) * 7 * s, y - 3 * s); ctx.stroke();
      }
    }
  }

  function draw(ctx, p, t, zoom) {
    if (p.type === "grass") drawGrass(ctx, p, t);
    else if (p.type === "daisy") drawDaisy(ctx, p, t, zoom);
    else if (p.type === "poppy") drawPoppy(ctx, p, t, zoom);
    else if (p.type === "lavender") drawLavender(ctx, p, t);
    else if (p.type === "reed") drawReed(ctx, p, t, zoom);
    else drawTallGrass(ctx, p, t, zoom);
  }

  window.Plants = { draw, disc };
})();
