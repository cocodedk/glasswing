# Contributing to Glasswing

Glasswing is a small static site, so there is little to set up.

## Local Setup
1. Clone the repo.
2. Run `sh scripts/install-hooks.sh`. Hooks are per-checkout config and are not active after a fresh clone until you do this.
3. Open `index.html` in a browser, or serve the folder with `python3 -m http.server`.

## Checks
```
sh scripts/verify.sh
```
This runs `node --check` on root `*.js` files and the 200-line limit for code files. CI runs it too.

## Style
- Plain JavaScript, no build step and no dependencies.
- Keep each code file under 200 lines. Split by concern when a file grows.
- Keep commit messages in Conventional Commits form, for example `fix: keep wings in frame on zoom`.

## Pull Requests
- Run `sh scripts/verify.sh` and check the change in a browser.
- Update the README if behavior or files change.

`git push --no-verify` bypasses the hooks by design. Do not use it to skip a failing check.
