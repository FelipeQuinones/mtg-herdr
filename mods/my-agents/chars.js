// Which MTG character each agent session shows. Pure: node tests import it, and so do my-tabs and my-pane.
export const COUNT = 20;
export const charPath = (n) => `my-art/mtg-icons/mtg_char_${n}.png`;

// Terminal address → character 1..COUNT. Hash the address, then step past characters
// already taken, so agents on screen differ until all COUNT are in use.
// shortcut: when an agent that won a collision closes, a later one may switch character; save picks if that bothers.
export function assignChars(addresses) {
  const out = new Map(), used = new Set();
  for (const a of [...new Set(addresses)].sort()) {
    if (used.size >= COUNT) used.clear();
    let n = [...a].reduce((s, c) => s + c.codePointAt(0), 0) % COUNT;
    while (used.has(n)) n = (n + 1) % COUNT;
    used.add(n);
    out.set(a, n + 1);
  }
  return out;
}
