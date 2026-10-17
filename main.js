/* Scene loop: three dragonflies; zoom locks onto the one nearest the centre. */
(function () {
  "use strict";
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d");
  const garden = window.Garden.create(20261017);
  const bugs = window.Species.list.map((species) => ({
    species,
    dragonfly: window.Dragonfly.create(species),
    flight: window.Flight.create(species.flight.seed, species.flight)
  }));
  const hint = document.querySelector(".hint");
  const baseHint = hint.textContent;

  const MIN_ZOOM = 1, WORLD_HEIGHT = 1100;
  let maxZoom = 5;
  let width = 0, height = 0, dpr = 1;
  let zoom = 1, targetZoom = 1;
  let time = 0, last = performance.now();
  let camX = 1100, camY = 520, focus = null, usedOnce = false;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.touchAction = "none";
    // Keep a whole insect in frame on narrow screens.
    maxZoom = Math.max(1, Math.min(5, (width * WORLD_HEIGHT) / (height * 290)));
    targetZoom = Math.min(targetZoom, maxZoom);
    zoom = Math.min(zoom, maxZoom);
  }
  window.addEventListener("resize", resize);
  resize();

  const clampZoom = (z) => Math.max(MIN_ZOOM, Math.min(maxZoom, z));
  function used() { usedOnce = true; }
  function zoomBy(f) { targetZoom = clampZoom(targetZoom * f); used(); }

  // Deep link, e.g. index.html#zoom=6&focus=darter
  const link = /zoom=([\d.]+)/.exec(location.hash);
  if (link) { targetZoom = clampZoom(parseFloat(link[1]) || 1); zoom = targetZoom; }
  const wanted = /focus=(\w+)/.exec(location.hash);
  if (wanted) focus = bugs.find((b) => b.species.id === wanted[1]) || null;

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
  function pinchDist() {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) pinch = { dist: pinchDist(), zoom: targetZoom };
    used();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size === 2 && pinch.dist > 0) {
      targetZoom = clampZoom(pinch.zoom * pinchDist() / pinch.dist);
    }
  });
  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  // Body centre in world space, matching the camera framing below.
  function centreOf(b) {
    const f = b.flight.state;
    return [f.x - 46 * f.facing * Math.cos(f.pitch), f.y - 46 * Math.sin(f.pitch) - 34];
  }
  function groupCentre() {
    let x = 0, y = 0;
    for (const b of bugs) { const c = centreOf(b); x += c[0]; y += c[1]; }
    return [x / bugs.length, y / bugs.length];
  }
  function pickFocus() {
    let best = bugs[0], bd = Infinity;
    for (const b of bugs) {
      const c = centreOf(b), dx = c[0] - camX, dy = c[1] - camY, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }

  let hintState = null;
  function setHint(state) {
    if (state === hintState) return;
    hintState = state;
    hint.classList.toggle("species", !!state);
    if (state) {
      hint.textContent = state;
      hint.classList.remove("quiet");
    } else {
      hint.textContent = baseHint;
      hint.classList.toggle("quiet", usedOnce);
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;

    zoom += (targetZoom - zoom) * Math.min(1, dt * 9);
    if (Math.abs(targetZoom - zoom) < 0.0005) zoom = targetZoom;

    for (const b of bugs) b.flight.update(dt, time);

    // Lock on when zoom begins; release only after zooming back out.
    const wantZoom = targetZoom > 1.02;
    if (wantZoom && !focus) focus = pickFocus();
    if (!wantZoom && zoom < 1.02) focus = null;

    let tx, ty;
    if (focus) {
      const c = centreOf(focus), f = focus.flight.state;
      tx = c[0] + f.vx * 0.05; ty = c[1] + f.vy * 0.04;
    } else {
      const c = groupCentre(); tx = c[0]; ty = c[1];
    }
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
    bugs.sort((a, b) => a.flight.state.y - b.flight.state.y);
    for (const b of bugs) {
      const f = b.flight.state;
      b.dragonfly.update(dt, f.speed);
      if (f.x < view.left - 280 || f.x > view.right + 280 ||
          f.y < view.top - 240 || f.y > view.bottom + 240) continue;
      b.dragonfly.draw(ctx, f.x, f.y, f.pitch, f.facing, time, zoom, f.speed);
    }
    garden.drawFront(ctx, view, time);
    ctx.restore();

    setHint(focus && zoom > 1.04 ? focus.species.name + " · " + focus.species.latin : "");
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
