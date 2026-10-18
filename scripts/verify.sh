#!/bin/sh
# Static checks shared by CI and the pre-commit hook:
# JS syntax (node --check) and the 200-line file-size rule for code files.
set -eu
cd "$(dirname "$0")/.."

status=0

for f in *.js; do
  node --check "$f" || status=1
done

for f in *.js *.css *.html; do
  lines=$(wc -l < "$f")
  if [ "$lines" -gt 200 ]; then
    echo "verify: $f has $lines lines (limit 200)" >&2
    status=1
  fi
done

[ "$status" -eq 0 ] && echo "verify: ok"
exit "$status"
