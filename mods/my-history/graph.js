// The log format main.js asks git for: the message line, then a meta line git keeps the graph going through.
export const FORMAT = "--format=%x1fC%x1f%s%n%x1fM%x1f%h%x1f%D%x1f%an · %ar";

// One row per line of `git log --graph`: a commit's message, its meta line, or graph lines only.
export function parseGraph(stdout) {
  return stdout.split("\n").filter(Boolean).map((line) => {
    const [graph, kind, ...f] = line.split("\x1f");
    const row = { graph };
    if (kind === "C") return { ...row, subject: f[0] };
    if (kind === "M") return { ...row, hash: f[0], refs: f[1] ? f[1].split(", ") : [], meta: f[2] };
    return row;
  });
}
