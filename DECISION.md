# Decision: Dragonfly in a Garden

Status: kept, built as a static page.
Feature requested: a dragonfly that flies around in a garden, with a view that can be zoomed in on it.

Named human: the project owner (single requester). The problem is a calm, attractive
interactive scene with a satisfying close-up of the dragonfly. Nothing here serves a
department, a roadmap, or an unnamed future user.

## 1. Question the requirements

| Requirement | What it actually solves | Verdict |
| --- | --- | --- |
| A dragonfly | The subject of the scene; the thing worth watching and zooming into | Keep |
| Flies around | Makes the scene alive; gives the eye something to follow | Keep |
| In a garden | Context, scale, and something for the zoom to reveal | Keep, but minimal |
| View can be zoomed in on it | The interaction; rewards attention with close-up detail | Keep |
| Static page, small files, no build, no external deps | Runs by opening a file; stays inspectable and portable | Constraint, keep |
| "Dragonfly" means realistic anatomy/physics | Not stated by the requester; a readable stylized dragonfly meets the goal | Reject |
| "Garden" means many species, growth, weather | Not stated; a few plants give the same context | Reject |
| Zoom means pan, orbit, or a map | Not stated; zoom centered on the subject is the smallest thing that works | Reject |

The requester named no art style, zoom range, touch requirement, or device target.
Those are assumptions, recorded at the end.

## 2. Delete

Deleted outright:

- 3D/WebGL engine, CDN library, textures, models, sprites, fonts.
- Realistic flight physics: velocity, acceleration, collision, flocking, aerodynamics.
- Large explorable world, drag panning, camera orbit, minimap.
- Procedural garden growth, many plant species, seasons, weather, day/night.
- Sound, menus, settings, pause, speed slider, analytics, persistence.
- Build tooling, package manager, test framework, Docker, git operations.

Tried to delete and put back (the 10% rule):

- Deleting the garden left the dragonfly floating on an empty backdrop. It lost scale,
  depth, and most of the reason to look around. Put back a minimal static garden:
  sky, hedge, ground, grass tufts, and a few flowers.
- Deleting zoom removed the stated interaction. Put back a single clamped zoom,
  centered on the dragonfly.
- Deleting all close-up detail made zooming pointless. Put back a small amount:
  wing veins, abdomen segments, and compound-eye facets that appear as you zoom.

Nothing else deleted had to come back.

## 3. Simplify

- One full-viewport Canvas 2D element. One `requestAnimationFrame` loop.
- One camera: position follows the dragonfly, scale is the zoom. No pan, no rotation.
- One dragonfly, drawn from primitives in local coordinates. Side view, four wings,
  two eyes. No sprite sheet, no skeleton, no physics.
- Flight is a closed-form sum of sines for x and y; heading is the derivative. No
  simulation state to tune or debug.
- Garden is generated once from a fixed seed into a small plant list, then drawn as
  vectors each frame. It stays crisp at any zoom and needs no image assets.
- Three small JS files by concern (garden, dragonfly, camera/loop), each far under
  200 lines, loaded as classic scripts so `file://` works without a server.

## 4. Speed it up

- Device pixel ratio capped at 2; canvas resized on window resize.
- Only visible work: one pass over the plant list (about 100 items) with simple paths.
- No per-frame allocations of gradients or plant data; they are built once.
- Vector redraw instead of upscaled bitmaps keeps the close-up sharp.

## 5. Automate

Nothing. The page has no build, no deploy, no generated assets, and no recurring job.
Automation would add a pipeline around a single static file set and make the simplest
version harder to inspect. The only repeatable check, a headless screenshot and line
count, was run once during this build and is recorded below; it is not kept as a
pipeline.

## Jev decisions

Asked with `jev.py jev_request.json --gate 0.6`. All six answers cleared the gate.

| Call | Jev choice | Probability | Confidence |
| --- | --- | --- | --- |
| Keep a minimal garden or delete it | keep_minimal_garden | 1.00 | 1.00 |
| Add drag panning or delete it | delete_pan | 1.00 | 1.00 |
| Single canvas or split layers | single_canvas | 1.00 | 1.00 |
| Parametric paths or steering simulation | parametric_paths | 1.00 | 1.00 |
| Keep close-up detail or delete it | keep_detail | 1.00 | 1.00 |
| Wheel only or wheel plus buttons | wheel_and_buttons | 0.98 | 0.96 |

No answer fell below 0.6, so none was escalated.

Plan gate: `plan-gate.sh` returned `UNSURE — simplicity 0.58, confidence 0.00`.
Per the skill, that is a call for my own judgment, not a pass. I judged the four-step
plan simple enough: every step is load-bearing (markup, styling, scene code, one
verification pass), it adds no dependency, no abstraction, and no file that the page
does not load. The low score appears to reflect the verification step and the
three-file split, both of which serve the stated constraints rather than future needs.
The plan was kept unchanged.

## Kept version

- `index.html`: canvas, hint, two zoom buttons, classic script tags.
- `styles.css`: full-viewport layout, frosted controls, vignette.
- `garden.js`: seeded minimal garden drawn with Canvas 2D paths.
- `dragonfly.js`: stylized side-view dragonfly with wings, veins, eyes, and
  zoom-gated close-up detail.
- `main.js`: DPR-aware canvas, camera, parametric flight, wheel/button zoom, loop.

Assumptions and constants chosen by the builder:

- Art style: stylized, soft, naturalistic palette; side-view dragonfly over a
  garden seen from a low viewpoint.
- Zoom range 1x to 8x, wheel plus on-screen buttons, camera always centered on the
  dragonfly. No panning.
- Garden is generated from a fixed seed so it is stable between reloads.
- Desktop-first; touch users can use the buttons. Pinch zoom is not implemented.
- No external network requests of any kind.

## Verification

- All files are under 200 lines.
- Headless screenshot at 1x and 6x, with no console errors, checked during the build.
