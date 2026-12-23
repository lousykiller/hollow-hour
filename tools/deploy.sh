#!/usr/bin/env bash
# tools/deploy.sh "message" : build and push dist/ to the gh-pages branch (the live link). Run the tests first.
set -euo pipefail; cd "$(dirname "$0")/.."; rm -rf dist; node tools/build.mjs; W=$(mktemp -d); git fetch -q origin gh-pages; git worktree add -q --detach "$W" origin/gh-pages
(cd "$W"; find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +); cp -r dist/. "$W"/
(cd "$W"; git add -A; git commit -qm "${1:-Update the live game}

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01D9DM7myVieRRCA6S3DdV3T"; git push -q origin HEAD:gh-pages); git worktree remove --force "$W"; echo live soon: https://lousykiller.github.io/hollow-hour/
