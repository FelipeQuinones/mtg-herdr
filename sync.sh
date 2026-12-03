#!/usr/bin/env bash
# Build the commanders, copy this repo's layouts, mods, themes and art into Herdr's folder, then check the mods.
#   ./sync.sh          copy once
#   ./sync.sh --watch  copy again every second while you edit (Ctrl-C to stop)
# Copies, not symlinks: Herdr loads symlinked files but doesn't hot-reload edits made through them (herdr-app 0.1.18).
set -euo pipefail
cd "$(dirname "$0")"
H="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
shopt -s nullglob

# Only my-* names: a repo file named like a shipped one (main, spaces, tabs...) would overwrite Herdr's copy.
for p in layouts/* mods/* themes/*; do
  [[ $(basename "$p") == my-* ]] || { echo "refusing $p: name it my-*" >&2; exit 1; }
done

sync() {
  # One layout + theme per commander (commanders/AGENTS.md), written to build/.
  node scripts/build-commanders.mjs >/dev/null || return 1
  # Mods can't import from another mod's folder: my-agents/chars.js is the one source, copied (git ignores the copies).
  for m in my-pane my-tabs my-toast; do cp mods/my-agents/chars.js "mods/$m/chars.js"; done
  # Images live under my-art/ in Herdr's folder, so they can't collide with Herdr's own files either.
  # Art first: a layout synced before its image would point at a missing file.
  if [ -d art ]; then rsync -a --exclude '*.md' art/ "$H/my-art/"; fi
  for c in commanders/*/; do mkdir -p "$H/my-art/$c" && cp "$c/background.png" "$H/my-art/$c"; done
  # Themes before layouts: a layout naming a theme that hasn't arrived yet is rejected.
  for d in themes build/themes mods layouts build/layouts; do
    if [ -d "$d" ]; then rsync -a --exclude gpui-kit.d.ts "$d/" "$H/${d#build/}/"; fi
  done
}

sync
for m in mods/*/; do herdr-app check "$H/$m"; done
herdr-app status | grep -A5 '"errors"'

if [ "${1:-}" = --watch ]; then
  echo "watching; Ctrl-C to stop"
  while sleep 1; do sync || echo "commander build failed; fix it and save again" >&2; done
fi
