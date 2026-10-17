/* Flight: darting, hovering and quick turns with body pitch. */
(function () {
  "use strict";
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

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
    const B = { left: 470, right: 1730, top: 420, bottom: 610 };
    const f = {
      x: 1010, y: 500, vx: 0, vy: 0,
      pitch: 0, facing: 1, speed: 0,
      mode: "hover", timer: 1.0,
      hx: 1010, hy: 500, tx: 1010, ty: 500
    };

    function hover() {
      f.hx = clamp(f.x + (rand() - 0.5) * 120, B.left, B.right);
      f.hy = clamp(f.y + (rand() - 0.5) * 80, B.top, B.bottom);
      f.mode = "hover";
      // Sometimes only a brief pause before the next dash.
      f.timer = rand() < 0.34 ? 0.18 + rand() * 0.24 : 0.75 + rand() * 1.5;
    }

    function dart() {
      const a = rand() * TAU, d = 140 + rand() * 300;
      f.tx = clamp(f.x + Math.cos(a) * d, B.left, B.right);
      f.ty = clamp(f.y + Math.sin(a) * d * 0.75, B.top, B.bottom);
      const len = Math.hypot(f.tx - f.x, f.ty - f.y) || 1;
      const burst = 290 + rand() * 230;
      f.vx += (f.tx - f.x) / len * burst;
      f.vy += (f.ty - f.y) / len * burst;
      f.mode = "dart";
      f.timer = 0.30 + rand() * 0.38;
    }

    function update(dt, time) {
      f.timer -= dt;
      if (f.timer <= 0) {
        if (f.mode === "hover") dart(); else hover();
      }

      let tx, ty, k, damp, maxSpeed;
      if (f.mode === "dart") {
        tx = f.tx; ty = f.ty; k = 14; damp = 2.4; maxSpeed = 760;
        if (Math.hypot(tx - f.x, ty - f.y) < 26) hover();
      } else {
        tx = f.hx + Math.sin(time * 1.7 + 1.3) * 13;
        ty = f.hy + Math.cos(time * 1.3) * 9;
        k = 5.5; damp = 4.8; maxSpeed = 150;
      }

      const ax = (tx - f.x) * k - f.vx * damp;
      const ay = (ty - f.y) * k - f.vy * damp;
      f.vx += ax * dt; f.vy += ay * dt;
      const sp = Math.hypot(f.vx, f.vy);
      if (sp > maxSpeed) { f.vx *= maxSpeed / sp; f.vy *= maxSpeed / sp; }
      f.x += f.vx * dt; f.y += f.vy * dt;

      if (f.x < B.left) { f.x = B.left; f.vx = Math.abs(f.vx) * 0.4; }
      else if (f.x > B.right) { f.x = B.right; f.vx = -Math.abs(f.vx) * 0.4; }
      if (f.y < B.top) { f.y = B.top; f.vy = Math.abs(f.vy) * 0.4; }
      else if (f.y > B.bottom) { f.y = B.bottom; f.vy = -Math.abs(f.vy) * 0.4; }

      f.speed = Math.hypot(f.vx, f.vy);
      if (f.vx > 30) f.facing = 1;
      else if (f.vx < -30) f.facing = -1;

      const targetPitch = clamp(Math.atan2(f.vy, Math.abs(f.vx) + 90) * 0.95, -0.48, 0.48);
      f.pitch += (targetPitch - f.pitch) * Math.min(1, dt * 8);
    }

    return { state: f, update };
  }

  window.Flight = { create };
})();
