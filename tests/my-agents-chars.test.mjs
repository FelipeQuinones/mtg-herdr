// node tests/my-agents-chars.test.mjs
import assert from "node:assert/strict";
import { assignChars, charPath, COUNT } from "../mods/my-agents/chars.js";

const a = assignChars(["t11", "t12", "vps/t3"]);
assert.deepEqual(a, assignChars(["vps/t3", "t11", "t12", "t11"]), "order and repeats don't matter");
assert.equal(new Set(a.values()).size, 3, "different agents, different characters");
assert.equal(assignChars(["t12", "t21"]).size, 2, "a hash collision still gives both a character");
assert.notEqual(assignChars(["t12", "t21"]).get("t12"), assignChars(["t12", "t21"]).get("t21"));
const many = assignChars(Array.from({ length: COUNT }, (_, i) => `t${i}`));
assert.equal(new Set(many.values()).size, COUNT, "all characters used before any repeats");
assert.ok([...many.values()].every((n) => n >= 1 && n <= COUNT));
assert.equal(charPath(7), "my-art/mtg-icons/mtg_char_7.png");
console.log("ok");
