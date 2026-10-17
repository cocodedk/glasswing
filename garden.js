/* Garden: meadow plants, tall reeds around the flight corridor, bokeh. */
(function () {
  "use strict";
  const TAU = Math.PI * 2, HORIZON = 740, LEFT = -700, RIGHT = 2700;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const disc = window.Plants.disc;

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function create(seed) {
    const rand = rng(seed);
    const backdrop = window.Backdrop.create(rand);
    const plants = [], bokeh = [], fronds = [], pollen = [], motes = [], midges = [];

    function push(type, x, y, h, lean, tone) {
      const depth = clamp((y - HORIZON) / 380, 0, 1);
      plants.push({
        type, x, y, h, scale: 0.8 + rand() * 0.5,
        lean: lean * (0.5 + rand()), phase: rand() * TAU, tone, depth,
        green: `hsl(${94 + tone * 26}, ${24 + tone * 16}%, ${32 + (1 - depth) * 9 + tone * 7}%)`,
        green2: `hsl(${88 + tone * 30}, ${22 + tone * 12}%, ${41 + (1 - depth) * 9 + tone * 8}%)`
      });
    }

    for (let i = 0; i < 60; i++) push("grass", LEFT + rand() * (RIGHT - LEFT), 745 + rand() * 380, 70 + rand() * 150, (rand() - 0.5) * 2, rand());
    for (let i = 0; i < 13; i++) push("daisy", LEFT + rand() * (RIGHT - LEFT), 790 + rand() * 300, 170 + rand() * 130, (rand() - 0.5) * 0.5, rand());
    for (let i = 0; i < 10; i++) push("poppy", LEFT + rand() * (RIGHT - LEFT), 800 + rand() * 290, 160 + rand() * 110, (rand() - 0.5) * 0.5, rand());
    for (let i = 0; i < 12; i++) push("lavender", LEFT + rand() * (RIGHT - LEFT), 780 + rand() * 310, 200 + rand() * 130, (rand() - 0.5) * 0.35, rand());

    // The corridor where the dragonfly flies: tall stems and seed heads keep
    // the background alive at maximum zoom.
    for (let i = 0; i < 28; i++) push("tall", 370 + rand() * 1460, 820 + rand() * 190, 260 + rand() * 240, (rand() - 0.5) * 0.4, rand());
    for (let i = 0; i < 20; i++) push("reed", 390 + rand() * 1440, 870 + rand() * 160, 340 + rand() * 260, (rand() - 0.5) * 0.35, rand());
    for (let i = 0; i < 8; i++) push("lavender", 470 + rand() * 1340, 790 + rand() * 160, 250 + rand() * 150, (rand() - 0.5) * 0.3, rand());
    for (let i = 0; i < 6; i++) push("daisy", 520 + rand() * 1220, 810 + rand() * 150, 260 + rand() * 90, (rand() - 0.5) * 0.3, rand());
    for (let i = 0; i < 4; i++) push("poppy", 560 + rand() * 1140, 820 + rand() * 150, 250 + rand() * 90, (rand() - 0.5) * 0.3, rand());
    plants.sort((a, b) => a.y - b.y);

    for (let i = 0; i < 16; i++) fronds.push({
      x: 260 + rand() * 1580, y: 220 + rand() * 440,
      rx: 42 + rand() * 72, ry: 12 + rand() * 24,
      rot: (rand() - 0.5) * 1.4, phase: rand() * TAU
    });
    for (let i = 0; i < 30; i++) bokeh.push({
      x: LEFT + rand() * (RIGHT - LEFT), y: 110 + rand() * 660,
      r: 20 + rand() * 62, tone: rand(), phase: rand() * TAU,
      drift: 3 + rand() * 6, front: rand() < 0.4
    });
    for (let i = 0; i < 56; i++) pollen.push({
      x: LEFT + rand() * (RIGHT - LEFT), y: 120 + rand() * 680,
      r: 0.8 + rand() * 3.2, phase: rand() * TAU, speed: 0.06 + rand() * 0.12, tone: rand()
    });
    for (let i = 0; i < 10; i++) motes.push({
      x: LEFT + rand() * (RIGHT - LEFT), y: 200 + rand() * 520,
      r: 5 + rand() * 10, phase: rand() * TAU, tone: rand()
    });
    for (let i = 0; i < 6; i++) midges.push({
      x: 450 + rand() * 1300, y: 330 + rand() * 300,
      phase: rand() * TAU, amp: 8 + rand() * 26
    });

    let ready = false, frondGrad = null;
    function gradients(ctx) {
      if (ready) return;
      ready = true;
      for (const b of bokeh) {
        const c = b.tone > 0.82 ? "255,222,228" : b.tone > 0.62 ? "255,240,196"
          : b.tone > 0.3 ? "224,244,214" : "206,238,232";
        b.grad = ctx.createRadialGradient(0, 0, 0, 0, 0, b.r);
        b.grad.addColorStop(0, `rgba(${c},0.32)`);
        b.grad.addColorStop(0.5, `rgba(${c},0.14)`);
        b.grad.addColorStop(1, `rgba(${c},0)`);
      }
      frondGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      frondGrad.addColorStop(0, "rgba(148,188,138,0.14)");
      frondGrad.addColorStop(0.6, "rgba(148,188,138,0.07)");
      frondGrad.addColorStop(1, "rgba(148,188,138,0)");
      for (const m of motes) {
        m.grad = ctx.createRadialGradient(0, 0, 0, 0, 0, m.r);
        m.grad.addColorStop(0, "rgba(255,250,220,0.34)");
        m.grad.addColorStop(0.45, "rgba(255,246,200,0.12)");
        m.grad.addColorStop(1, "rgba(255,246,200,0)");
      }
    }

    function visible(view, x, y, padX, padY) {
      return x > view.left - padX && x < view.right + padX &&
             y > view.top - padY && y < view.bottom + padY;
    }

    function drawBokeh(ctx, view, t, front) {
      for (const b of bokeh) {
        if (!!b.front !== front) continue;
        const x = b.x + Math.sin(t * 0.07 + b.phase) * b.drift * 6;
        const y = b.y + Math.cos(t * 0.05 + b.phase) * b.drift * 3;
        if (!visible(view, x, y, b.r, b.r)) continue;
        ctx.save(); ctx.translate(x, y);
        ctx.fillStyle = b.grad;
        ctx.beginPath(); ctx.arc(0, 0, b.r, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }

    function draw(ctx, view, t) {
      gradients(ctx);
      backdrop.draw(ctx, view);
      for (const f of fronds) {
        const x = f.x + Math.sin(t * 0.1 + f.phase) * 22;
        const y = f.y + Math.cos(t * 0.08 + f.phase) * 12;
        if (!visible(view, x, y, f.rx, f.ry)) continue;
        ctx.save(); ctx.translate(x, y);
        ctx.rotate(f.rot + Math.sin(t * 0.2 + f.phase) * 0.05);
        ctx.scale(f.rx, f.ry);
        ctx.fillStyle = frondGrad;
        ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill();
        ctx.restore();
      }
      for (const p of plants) {
        if (!visible(view, p.x, p.y, 110, p.h + 90)) continue;
        window.Plants.draw(ctx, p, t, view.zoom);
      }
      drawBokeh(ctx, view, t, false);

      for (const m of pollen) {
        const x = m.x + Math.sin(t * m.speed + m.phase) * 46;
        const y = m.y + Math.cos(t * m.speed * 0.7 + m.phase) * 20;
        if (!visible(view, x, y, 40, 40)) continue;
        disc(ctx, x, y, m.r * 2.8, `rgba(255,248,205,${0.04 + m.tone * 0.05})`);
        disc(ctx, x, y, m.r, `rgba(255,252,225,${0.18 + m.tone * 0.3})`);
      }
      for (const m of motes) {
        const x = m.x + Math.sin(t * 0.11 + m.phase) * 60;
        const y = m.y + Math.cos(t * 0.08 + m.phase) * 34;
        if (!visible(view, x, y, m.r, m.r)) continue;
        ctx.save(); ctx.translate(x, y);
        ctx.fillStyle = m.grad;
        ctx.beginPath(); ctx.arc(0, 0, m.r, 0, TAU); ctx.fill();
        ctx.restore();
      }
      for (const g of midges) {
        const x = g.x + Math.sin(t * 0.9 + g.phase) * g.amp;
        const y = g.y + Math.cos(t * 1.3 + g.phase) * g.amp * 0.5;
        if (!visible(view, x, y, 30, 30)) continue;
        const flap = Math.sin(t * 42 + g.phase) * 2;
        ctx.strokeStyle = "rgba(232,246,240,0.38)"; ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3.2, y - 2 + flap);
        ctx.moveTo(x, y); ctx.lineTo(x - 3.2, y + 2 - flap); ctx.stroke();
        disc(ctx, x, y, 1.1, "rgba(42,62,54,0.6)");
      }
    }

    function drawFront(ctx, view, t) {
      drawBokeh(ctx, view, t, true);
    }

    return { draw, drawFront };
  }

  window.Garden = { create };
})();
