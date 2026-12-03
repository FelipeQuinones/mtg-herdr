// node tests/my-history-graph.test.mjs
import assert from "node:assert/strict";
import { parseGraph } from "../mods/my-history/graph.js";

const rows = parseGraph([
  "* \x1fC\x1fdocs: add x",
  "| \x1fM\x1fd4070b5\x1fHEAD -> main, tag: v1\x1fAna · 2 hours ago",
  "|\\",
  "| * \x1fC\x1ffeat: y",
  "| | \x1fM\x1fac8e4b4\x1f\x1fAna · 3 hours ago",
  "",
].join("\n"));
assert.deepEqual(rows, [
  { graph: "* ", subject: "docs: add x" },
  { graph: "| ", hash: "d4070b5", refs: ["HEAD -> main", "tag: v1"], meta: "Ana · 2 hours ago" },
  { graph: "|\\" },
  { graph: "| * ", subject: "feat: y" },
  { graph: "| | ", hash: "ac8e4b4", refs: [], meta: "Ana · 3 hours ago" },
]);
console.log("ok");
