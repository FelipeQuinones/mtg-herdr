// node tests/commanders.test.mjs
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildCommanders } from "../scripts/build-commanders.mjs";

const dir = new URL("../commanders", import.meta.url).pathname;
const { layouts, themes } = buildCommanders(dir);
const vivi = layouts["my-vivi"];
assert.equal(vivi.theme, "my-vivi");
assert.deepEqual(vivi.background, { image: "my-art/commanders/vivi/background.png", fit: "cover" });
assert.equal(vivi.colors.accent, "#4aa8ff");
assert.equal(themes["my-vivi"].ansi.length, 16);

// A commander missing theme.json is refused, naming the folder.
const tmp = mkdtempSync(join(tmpdir(), "commanders-"));
cpSync(dir, tmp, { recursive: true });
rmSync(join(tmp, "vivi", "theme.json"));
assert.throws(() => buildCommanders(tmp), /commanders\/vivi: missing theme.json/);
rmSync(tmp, { recursive: true });
console.log("ok");
