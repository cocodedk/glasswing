/* Camera for the top view: zoom about a point (wheel, pinch, buttons, keys); drag or pinch to pan. No loop, redraws on input only. */
(function () {
  "use strict";
  const clamp = window.Util.clamp;
  const WORLD_W = 1600, WORLD_H = 1100, MAX_ZOOM = 200;

  function create(canvas, draw) {
    const v = {
      W: 0, H: 0, dpr: 1, fit: 1, zoom: 1,
      cx: WORLD_W / 2, cy: WORLD_H / 2, scale: 1,
      left: 0, top: 0, right: 0, bottom: 0
    };
    const pointers = new Map();
    const readout = document.getElementById("zoom-level");
    let prev = null;

    // Keeps the view inside the garden; centred when the garden is smaller than the window.
    function setScale() {
      v.scale = v.fit * v.zoom;
      const hw = v.W / 2 / v.scale, hh = v.H / 2 / v.scale;
      v.cx = 2 * hw >= WORLD_W ? WORLD_W / 2 : clamp(v.cx, hw, WORLD_W - hw);
      v.cy = 2 * hh >= WORLD_H ? WORLD_H / 2 : clamp(v.cy, hh, WORLD_H - hh);
      v.left = v.cx - hw; v.right = v.cx + hw;
      v.top = v.cy - hh; v.bottom = v.cy + hh;
      if (readout) readout.textContent = "×" + (v.zoom < 10 ? v.zoom.toFixed(1) : Math.round(v.zoom));
    }

    function refit() {
      v.dpr = Math.min(window.devicePixelRatio || 1, 2);
      v.W = window.innerWidth; v.H = window.innerHeight;
      canvas.width = Math.round(v.W * v.dpr);
      canvas.height = Math.round(v.H * v.dpr);
      // Cover the window so the garden fills it at 1x; the clamp keeps the edges covered.
      v.fit = Math.max(v.W / WORLD_W, v.H / WORLD_H);
      setScale();
      draw();
    }

    // Zoom so the world point under screen point (sx, sy) stays under it.
    function zoomAt(sx, sy, factor) {
      const wx = v.cx + (sx - v.W / 2) / v.scale;
      const wy = v.cy + (sy - v.H / 2) / v.scale;
      v.zoom = clamp(v.zoom * factor, 1, MAX_ZOOM);
      v.scale = v.fit * v.zoom;
      v.cx = wx - (sx - v.W / 2) / v.scale;
      v.cy = wy - (sy - v.H / 2) / v.scale;
      schedule();
    }

    function panBy(dx, dy) {
      v.cx -= dx / v.scale; v.cy -= dy / v.scale;
      schedule();
    }

    function reset() {
      v.zoom = 1; v.cx = WORLD_W / 2; v.cy = WORLD_H / 2;
      schedule();
    }

    // Input only moves the camera; one redraw per frame however many events arrive.
    let pending = false;
    function schedule() {
      setScale();
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => { pending = false; draw(); });
    }

    function gesture() {
      const [a, b] = pointers.values();
      return {
        mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2,
        d: Math.hypot(a.x - b.x, a.y - b.y) || 1
      };
    }

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const dy = clamp(e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY, -200, 200);
      zoomAt(e.clientX, e.clientY, Math.exp(-dy * 0.0025));
    }, { passive: false });

    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      prev = null;
    });

    canvas.addEventListener("pointermove", (e) => {
      const p = pointers.get(e.pointerId);
      if (!p) return;
      if (pointers.size === 1) {
        const dx = e.clientX - p.x, dy = e.clientY - p.y;
        p.x = e.clientX; p.y = e.clientY;
        panBy(dx, dy);
        return;
      }
      p.x = e.clientX; p.y = e.clientY;
      const g = gesture();
      if (prev) {
        zoomAt(g.mx, g.my, g.d / prev.d);
        panBy(g.mx - prev.mx, g.my - prev.my);
      }
      prev = g;
    });

    const release = (e) => { pointers.delete(e.pointerId); prev = null; };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);

    document.getElementById("zoom-in").addEventListener("click", () => zoomAt(v.W / 2, v.H / 2, 1.6));
    document.getElementById("zoom-out").addEventListener("click", () => zoomAt(v.W / 2, v.H / 2, 1 / 1.6));
    window.addEventListener("keydown", (e) => {
      if (e.key === "+" || e.key === "=") zoomAt(v.W / 2, v.H / 2, 1.25);
      else if (e.key === "-" || e.key === "_") zoomAt(v.W / 2, v.H / 2, 1 / 1.25);
      else if (e.key === "0") reset();
    });
    window.addEventListener("resize", refit);

    return { state: () => v, refit };
  }

  window.TopView = { create };
})();
