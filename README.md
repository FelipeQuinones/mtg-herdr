# my-herdr

My personal interface for the [Herdr](https://herdr.dev) app: a layout and
mods, kept in git and copied into `~/.config/herdr-app`.

```
layouts/my-herdr.json   the window: a clone of Herdr's `main`, using my mods
mods/my-status/         the status bar: a clone of Herdr's `workspace-status`
themes/                 my-*.json theme files, when I add one
sync.sh                 copy into Herdr and check
```

## Use

```sh
./sync.sh           # copy into ~/.config/herdr-app, check each mod
./sync.sh --watch   # keep copying while you edit; Herdr reloads on save
herdr-app do layout.switch '{"name":"my-herdr"}'
```

`Ctrl+Shift+L` cycles layouts. If something breaks the window,
`Ctrl+Alt+Shift+Escape` always goes back to Herdr's default.

## Rules

- Name everything `my-*`; `sync.sh` refuses other names so it can't
  overwrite Herdr's own layouts and mods.
- Edit here, not in `~/.config/herdr-app` (the copies get overwritten).
- Herdr's guide: `~/.config/herdr-app/AGENTS.md`.
