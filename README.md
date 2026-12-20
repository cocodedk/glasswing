# Glasswing

Glasswing is a calm, interactive garden scene. Dragonflies fly through tall reeds, and you can
zoom in close on one of them. It runs as a static HTML and canvas page with plain JavaScript,
with no build step and no external dependencies.

## Website
- [Live site](https://glasswing.cocode.dk/)
- [Top-down view](https://glasswing.cocode.dk/top.html): a second page showing the same garden
  from above, with a top-down zoomable view.

## Features
- Dragonflies that fly around a garden of reeds and plants
- Zoom in on a dragonfly with scroll, pinch, or the + and − buttons
- An "About Glasswing" panel (top left, closed by default) with a plain-text description, so the page has readable text without JavaScript
- A single page: no install, no network calls, no tracking

## Run Locally
Open `index.html` in a browser, or serve the folder with any static server:

```
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`.

## Verify
```
sh scripts/verify.sh
```

The script runs `node --check` on every root `*.js` file and enforces the 200-line limit on code
files. CI runs the same script on every push and pull request.

## Install Git Hooks
After cloning, run this once so the pre-commit, commit-msg and pre-push hooks are active:

```
sh scripts/install-hooks.sh
```

## Architecture

```
index.html       page, metadata, About text, script order
styles.css       layout, overlay and About panel styles
main.js          loop, input, zoom
garden.js        garden composition
plants.js        reeds and plants
backdrop.js      sky and background
dragonfly.js     dragonfly assembly
body.js          abdomen and thorax
wings.js         wing shapes and beat
eye.js           compound eyes
head.js          head
flight.js        flight path
species.js       species parameters
util.js          small helpers
scripts/         verify.sh, install-hooks.sh
.githooks/       pre-commit, commit-msg, pre-push
design/          og-image.html, the source of og.png
```

| Layer | Choice |
|---|---|
| Rendering | HTML canvas 2D |
| Language | Plain JavaScript (no build, no modules bundler) |
| Hosting | GitHub Pages, custom domain `glasswing.cocode.dk` |
| CI | GitHub Actions: `node --check` and the file-size check |

## Author

**Babak Bandpey** — [cocode.dk](https://cocode.dk) | [LinkedIn](https://linkedin.com/in/babakbandpey) | [GitHub](https://github.com/cocodedk)

## License

MITNC-1.0 | © 2026 cocodedk (bb@cocode.dk)
