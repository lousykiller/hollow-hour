#!/usr/bin/env bash
# tools/trial.sh <commit> "message" : put one commit online at ?b=<id> beside the live game, which stays exactly as it is (lead thread only).
# Works for changes to code, style, models and the menu portraits (photos.json). Changed voices or music are shared by every version, so such a commit is refused.
set -euo pipefail; cd "$(dirname "$0")/.."; ROOT=$PWD; C=$(git rev-parse --verify "$1^{commit}"); git fetch -q origin gh-pages main
if ! git diff --quiet "$(git merge-base "$C" origin/main)" "$C" -- public ':!public/models' ':!public/photos.json'; then echo "this commit changes shared files in public/: not possible as a trial"; exit 1; fi
B=$(mktemp -d); W=$(mktemp -d); trap 'cd "$ROOT"; git worktree remove --force "$B" 2>/dev/null || true; git worktree remove --force "$W" 2>/dev/null || true' EXIT
git worktree add -q --detach "$B" "$C"; ln -s "$ROOT/node_modules" "$B/node_modules"; (cd "$B"; node tools/build.mjs); id=$(grep -o 'game.js?v=[a-z0-9]*' "$B/dist/index.html" | head -1 | cut -d= -f2)
git worktree add -q --detach "$W" origin/gh-pages; cp "$B/dist/game.js" "$W/game-$id.js"; cp "$B/dist/style.css" "$W/style-$id.css"; cp -r --update=none "$B/dist/models/." "$W/models/"
cp "$B/dist/photos.json" "$W/models/photos-$id.json"; sed -i "s#photos\.json#models/photos-$id.json#g" "$W/game-$id.js" # its own portraits, in the folder that deploys keep
cd "$W"; git add -A; if git diff --cached --name-status | grep -v '^A'; then echo "it would change a file that is already online: stopped"; exit 1; fi
git commit -qm "${2:-A trial version} (?b=$id). The live game is unchanged

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01D9DM7myVieRRCA6S3DdV3T"; git push -q origin HEAD:gh-pages; echo "trial soon: https://lousykiller.github.io/hollow-hour/?b=$id"
