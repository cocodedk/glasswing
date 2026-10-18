/* Top view entry: builds the garden and the dragonfly once, then redraws on load, resize, zoom and pan. */
(function () {
  "use strict";
  const canvas = document.getElementById("top-scene");
  const ctx = canvas.getContext("2d");
  const garden = window.TopGarden.create(20261018);
  const fly = window.TopDragonfly.create(800, 560);

  function draw() {
    const v = view.state();
    const k = v.dpr * v.scale;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k, 0, 0, k, v.dpr * (v.W / 2 - v.cx * v.scale), v.dpr * (v.H / 2 - v.cy * v.scale));
    window.TopGarden.draw(ctx, garden, v);
    window.TopDragonfly.draw(ctx, fly, v);
  }

  const view = window.TopView.create(canvas, draw);
  view.refit();
})();
