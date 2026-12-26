#!/usr/bin/env bash
# tools/deploy.sh "message" : build and push dist/ to the gh-pages branch (the live link). Run the tests first.
set -euo pipefail; cd "$(dirname "$0")/.."; rm -rf dist; node tools/build.mjs; W=$(mktemp -d); git fetch -q origin gh-pages; git worktree add -q --detach "$W" origin/gh-pages
# keep the last twelve versions (test links from trial.sh count too, and five were pushed out by them), so a party that is playing keeps its own (src/main.js sameBuild)
OLD=$(mktemp -d); (cd "$W"; id=$(grep -o 'game.js?v=[a-z0-9]*' index.html | head -1 | cut -d= -f2); [ -n "$id" ] && [ ! -f "game-$id.js" ] && cp game.js "game-$id.js" && cp style.css "style-$id.css"; ls game-*.js | sort | tail -12 | sed 's/^game-//;s/\.js$//' | while read -r v; do cp "game-$v.js" "style-$v.css" "$OLD"/; done)
# and the voices, music and models that went away stay for those versions: a night being played still asks for them
MEDIA=$(mktemp -d); (cd "$W"; for d in vo music models; do [ -d "$d" ] && cp -r "$d" "$MEDIA"/; done; true)
(cd "$W"; find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +); cp -r dist/. "$W"/; cp "$OLD"/* "$W"/; for d in vo music models; do [ -d "$MEDIA/$d" ] && cp -r --update=none "$MEDIA/$d/." "$W/$d/" || true; done
(cd "$W"; git add -A; git commit -qm "${1:-Update the live game}

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01D9DM7myVieRRCA6S3DdV3T"; git push -q origin HEAD:gh-pages); git worktree remove --force "$W"; echo live soon: https://lousykiller.github.io/hollow-hour/
