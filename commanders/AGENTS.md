# Commanders

A commander is one look for Herdr: background art, a terminal theme and window
colors. Each folder here becomes a Herdr layout and theme named
`my-<folder>` (`vivi/` → `my-vivi`). `scripts/build-commanders.mjs` builds them
from `base.json` into `build/`; `./sync.sh` runs it and installs the result.
People pick a commander by switching layouts (`Ctrl+Shift+L`, or Settings).

## The folder contract

```
<name>/            lowercase letters, digits and -
  background.png   covers the whole window
  theme.json       a Herdr theme: background, foreground, selection, cursor, ansi (16), all #rrggbb
  look.json        the window colors over the art
```

`look.json`, as Vivi has it:

```json
{
  "colors": { "chrome": "#0e1626b3", "background": "#0e1626cc", "accent": "#4aa8ff" },
  "gaps": "#0e162640"
}
```

- `colors` overrides Herdr theme colors by name for the whole window.
  `chrome` (sidebar, tab bar, status bar) and `background` (panels and
  terminals) carry an alpha byte: that glass is what lets the art show
  through. Any theme color name works here (`border`, `selected`, `hover`, …).
- `gaps` paints the layer behind the terminal and the right panel; its alpha
  sets how bright the art is in the gaps between them. Optional.
- Tint the glass with the theme's background hue (`#0e1626` → `#0e1626b3`) so
  the window reads as one palette.
- Match the glass alpha to the art's brightness: dark art reads well at `b3`
  (70%); bright art needs `e0` (88%) on `chrome`, or the status bar text washes
  out (Shorikai's pale sky did).

## Add a commander

1. Copy `vivi/` to `<name>/`.
2. Put the commander's art in `background.png`, and add an entry for it to
   `NOTICE.md` naming who owns it.
3. Write `theme.json` from the art's colors. Every ansi color 1–15 reaches a
   contrast ratio of at least 4.5:1 against the theme's `background` (WCAG
   relative luminance); ansi 0 is for dim hints and may sit lower.
4. Set `look.json` (above).
5. Run `./sync.sh`. A malformed commander stops it with the folder and the
   problem.
6. `herdr-app do layout.switch '{"name":"my-<name>"}'`, then `herdr-app shot`
   and look at the result.

Done when `./sync.sh` passes, `herdr-app status` lists no errors, and the
screenshot shows the art, the colors and readable text in every panel.

## Changing every commander at once

The window's structure (blocks, panels, mods, sizes) lives in `base.json`;
an edit there reaches every commander. Root `theme`, `background`, `colors`
and `work-body`'s `background` stay out of `base.json`: the build sets those
per commander.

## Gotchas

- Herdr rejects a layout whose theme or background image hasn't arrived yet.
  `sync.sh` copies art and themes before layouts; keep that order.
- A replaced `background.png` that Herdr has already shown may only appear
  after the window restarts (close and reopen Herdr; terminals keep running).
- `sync.sh` copies and never deletes. To remove a commander: switch to another
  layout, delete its folder, then delete
  `~/.config/herdr-app/layouts/my-<name>.json`,
  `~/.config/herdr-app/themes/my-<name>.json` and
  `~/.config/herdr-app/my-art/commanders/<name>/`.
