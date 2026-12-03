// Builds one Herdr layout and theme per commander: commanders/base.json + commanders/<name>/{theme,look}.json.
// Run by sync.sh; writes build/layouts/my-<name>.json and build/themes/my-<name>.json. See commanders/AGENTS.md.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const HEX = /^#[0-9a-fA-F]{6}$/, HEXA = /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/, NAME = /^[a-z0-9-]+$/;

function find(node, id) {
  if (node.id === id) return node;
  for (const c of node.children ?? []) { const f = find(c, id); if (f) return f; }
  return null;
}

function check(name, ok, problem) {
  if (!ok) throw new Error(`commanders/${name}: ${problem}`);
}

export function buildCommanders(dir) {
  const base = JSON.parse(readFileSync(join(dir, "base.json"), "utf8"));
  const layouts = {}, themes = {};
  for (const name of readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()) {
    const at = (f) => join(dir, name, f);
    check(name, NAME.test(name), "folder name must be lowercase letters, digits and -");
    check(name, existsSync(at("background.png")), "missing background.png");
    check(name, existsSync(at("theme.json")), "missing theme.json");
    check(name, existsSync(at("look.json")), "missing look.json");
    const theme = JSON.parse(readFileSync(at("theme.json"), "utf8"));
    for (const k of ["background", "foreground", "selection"]) check(name, HEX.test(theme[k] ?? ""), `theme.json ${k} must be #rrggbb`);
    check(name, Array.isArray(theme.ansi) && theme.ansi.length === 16 && theme.ansi.every((c) => HEX.test(c)), "theme.json ansi must be 16 #rrggbb colors");
    const look = JSON.parse(readFileSync(at("look.json"), "utf8"));
    check(name, look.colors && Object.values(look.colors).every((c) => HEXA.test(c)), "look.json colors must be #rrggbb or #rrggbbaa");
    check(name, look.gaps === undefined || HEXA.test(look.gaps), "look.json gaps must be #rrggbb or #rrggbbaa");

    const layout = structuredClone(base);
    layout.theme = `my-${name}`;
    layout.background = { image: `my-art/commanders/${name}/background.png`, fit: "cover" };
    layout.colors = look.colors;
    if (look.gaps) find(layout, "work-body").background = look.gaps;
    layouts[`my-${name}`] = layout;
    themes[`my-${name}`] = theme;
  }
  return { layouts, themes };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = join(fileURLToPath(import.meta.url), "../..");
  const out = join(root, "build");
  try {
    const { layouts, themes } = buildCommanders(join(root, "commanders"));
    rmSync(out, { recursive: true, force: true });
    for (const [kind, files] of [["layouts", layouts], ["themes", themes]]) {
      mkdirSync(join(out, kind), { recursive: true });
      for (const [n, data] of Object.entries(files)) writeFileSync(join(out, kind, `${n}.json`), JSON.stringify(data, null, 2) + "\n");
    }
    console.log(`commanders: ${Object.keys(layouts).join(", ")}`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
