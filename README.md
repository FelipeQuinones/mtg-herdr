# mtg-herder

My personal interface for the [Herdr](https://herdr.dev) app: one layout per
*commander* (art, theme, colors), mods, kept in git and copied into
`~/.config/herdr-app`.

```
commanders/base.json    the window's structure: a clone of Herdr's `main`, using my mods
commanders/<name>/      one look each (art, theme, colors) → layout my-<name>; see commanders/AGENTS.md
mods/my-status/         the status bar: a clone of Herdr's `workspace-status`
mods/my-tabs/           the tab bar: a clone of Herdr's `tabs`, plus a History button
mods/my-history/        the History panel: the repo's git log as a graph
mods/my-prs/            the PRs panel: the repo's open pull requests (via gh), click to open
mods/my-agents/         the agents list: a clone of Herdr's `agents`; AI agents show an MTG character
                        (chars.js picks it; sync.sh copies chars.js into my-tabs, my-pane and my-toast)
mods/my-pane/           the pane header: a clone of Herdr's `pane`, with the same characters
mods/my-toast/          notifications as cards: the agent's character and a mana-colored stripe
tests/                  node tests/<file> for the mods' plain-JS parts
art/                    agent character images, copied to ~/.config/herdr-app/my-art/ (not mine: see art/NOTICE.md)
scripts/build-commanders.mjs  builds each commander's layout and theme into build/ (sync.sh runs it)
sync.sh                 build, copy into Herdr and check
```

## Use

```sh
./sync.sh           # copy into ~/.config/herdr-app, check each mod
./sync.sh --watch   # keep copying while you edit; Herdr reloads on save
herdr-app do layout.switch '{"name":"my-vivi"}'
```

`Ctrl+Shift+L` cycles layouts. If something breaks the window,
`Ctrl+Alt+Shift+Escape` always goes back to Herdr's default.

## Rules

- Name everything `my-*`; `sync.sh` refuses other names so it can't
  overwrite Herdr's own layouts and mods.
- Edit here, not in `~/.config/herdr-app` (the copies get overwritten).
- Herdr's guide: `~/.config/herdr-app/AGENTS.md`.

## Art

The images in `art/` and the commanders' backgrounds are not mine and I claim
no ownership of them. See [art/NOTICE.md](art/NOTICE.md) and
[commanders/NOTICE.md](commanders/NOTICE.md).
