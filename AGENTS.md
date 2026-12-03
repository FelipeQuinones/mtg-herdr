# mtg-herder

My personal Herdr interface: a layout, mods and themes. Read
`~/.config/herdr-app/AGENTS.md` for how Herdr layouts and mods work before
changing anything; `~/.config/herdr-app/herdr.d.ts` and
`~/.config/herdr-app/gpui-kit.d.ts` are the API truth.

- This repo is the source. Edit here, never the copies in
  `~/.config/herdr-app/` (`./sync.sh` overwrites them).
- Run `./sync.sh` after every change. It copies everything in, runs
  `herdr-app check` on each mod and prints Herdr's errors. Don't call a
  change done until it passes. `herdr-app shot <file.png>` saves a screenshot of the window.
- Every layout, mod and theme is named `my-*` (sync.sh refuses others), so
  nothing here can overwrite Herdr's shipped files.
- Commanders (one look each: art, theme, window colors) live in `commanders/`;
  read `commanders/AGENTS.md` before adding or changing a commander or the
  layout's structure (`commanders/base.json`).
- Commit messages use Conventional Commits: `type: summary` in lowercase,
  e.g. `feat: add clock to status bar`, `fix: ...`, `docs: ...`, `chore: ...`.
- To start from a shipped mod or layout, clone it with Herdr, then move it here:
  `herdr-app do mod.clone '{"name":"files","as":"my-files"}'` and
  `mv ~/.config/herdr-app/mods/my-files mods/`.
