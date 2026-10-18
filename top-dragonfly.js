/* Emperor dragonfly from above: a soft shadow on the grass, then the four wings, the body and the head. */
(function () {
  "use strict";
  const Wings = window.TopWings, Body = window.TopBody, Head = window.TopHead;

  function create(ox, oy) {
    return {
      ox, oy,
      wings: [
        Wings.build(1, "hind", ox, oy), Wings.build(-1, "hind", ox, oy),
        Wings.build(1, "fore", ox, oy), Wings.build(-1, "fore", ox, oy)
      ],
      body: Body.create(ox, oy)
    };
  }

  function draw(ctx, fly, v) {
    ctx.save();
    ctx.translate(7, 10);
    for (const w of fly.wings) Wings.silhouette(ctx, w, "rgba(12,32,20,0.2)");
    Body.silhouette(ctx, fly.body, "rgba(12,32,20,0.22)");
    ctx.restore();
    for (const w of fly.wings) Wings.draw(ctx, w, v);
    Body.draw(ctx, fly.body, v);
    Head.draw(ctx, fly.ox, fly.oy, v);
  }

  window.TopDragonfly = { create, draw };
})();
