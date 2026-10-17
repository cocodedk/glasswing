/* Scene loop: the camera follows the dragonfly; zoom stays centred on it. */
(function () {
  "use strict";
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d");
  const garden = window.Garden.create(20261017);
  const dragonfly = window.Dragonfly.create();
  const flight = window.Flight.create(20261017);
  const hint = document.querySelector(".hint");

  const MIN_ZOOM = 1, WORLD_HEIGHT = 1100;
  let maxZoom = 5;
  let width = 0, height = 0, dpr = 1;
  let zoom = 1, targetZoom = 1;
  let time = 0, last = performance.now();
  let camX = null, camY = null, quiet = false;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.touchAction = "none";
    // Keep the whole insect in frame on narrow screens.
    maxZoom = Math.max(1, Math.min(5, (width * WORLD_HEIGHT) / (height * 290)));
    targetZoom = Math.min(targetZoom, maxZoom);
    zoom = Math.min(zoom, maxZoom);
  }
  window.addEventListener("resize", resize);
  resize();

  const clampZoom = (z) => Math.max(MIN_ZOOM, Math.min(maxZoom, z));
  function used() {
    if (!quiet) { quiet = true; hint.classList.add("quiet"); }
  }
  function zoomBy(f) { targetZoom = clampZoom(targetZoom * f); used(); }

  // Deep link, e.g. index.html#zoom=6
  const link = /zoom=([\d.]+)/.exec(location.hash);
  if (link) { targetZoom = clampZoom(parseFloat(link[1]) || 1); zoom = targetZoom; }

  document.getElementById("zoom-in").addEventListener("click", () => zoomBy(1.4));
  document.getElementById("zoom-out").addEventListener("click", () => zoomBy(1 / 1.4));
  window.addEventListener("keydown", (e) => {
    if (e.key === "+" || e.key === "=") zoomBy(1.35);
    else if (e.key === "-" || e.key === "_") zoomBy(1 / 1.35);
    else if (e.key === "0") { targetZoom = 1; used(); }
  });

  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    targetZoom = clampZoom(targetZoom * Math.exp(-d * 0.0015));
    used();
  }, { passive: false });

  canvas.addEventListener("dblclick", () => {
    targetZoom = targetZoom > 2 ? 1 : 4;
    used();
  });

  // Pinch: two pointers set zoom from the ratio of their distance.
  const pointers = new Map();
  let pinch = null;
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: targetZoom };
    }
    used();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch.dist > 0) targetZoom = clampZoom(pinch.zoom * d / pinch.dist);
    }
  });
  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;

    zoom += (targetZoom - zoom) * Math.min(1, dt * 9);
    if (Math.abs(targetZoom - zoom) < 0.0005) zoom = targetZoom;

    flight.update(dt, time);
    const f = flight.state;
    const pitch = f.pitch, facing = f.facing;

    // Centre the whole insect: abdomen behind, wing tips above.
    const bodyX = f.x - 46 * facing * Math.cos(pitch);
    const bodyY = f.y - 46 * Math.sin(pitch) - 34;
    const tx = bodyX + f.vx * 0.05;
    const ty = bodyY + f.vy * 0.04;
    if (camX === null) { camX = tx; camY = ty; }
    const ease = Math.min(1, dt * 11);
    camX += (tx - camX) * ease;
    camY += (ty - camY) * ease;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const scale = (height / WORLD_HEIGHT) * zoom;
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-camX, -camY);

    const view = {
      left: camX - width / 2 / scale, right: camX + width / 2 / scale,
      top: camY - height / 2 / scale, bottom: camY + height / 2 / scale,
      zoom, scale
    };
    garden.draw(ctx, view, time);
    dragonfly.update(dt, f.speed);
    dragonfly.draw(ctx, f.x, f.y, pitch, facing, time, zoom, f.speed);
    garden.drawFront(ctx, view, time);
    ctx.restore();

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
