import { View, div } from "gpui-kit";
import { v_flex, h_flex, Scrollbar, v_virtual_list } from "gpui-base";
import { spaces, panes, focused, exec, theme, settings, window } from "herdr";
import { FORMAT, parseGraph } from "./graph.js";

// Same repo the Changes panel shows: the focused terminal's folder, on its machine.
function location() {
  const space = spaces().find((s) => s.active), f = focused();
  const pane = f?.pane ? panes().find((p) => p.pane === f.pane) : null;
  const on = f?.pane === null ? (f.terminal?.includes("/") ? f.terminal.split("/")[0] : null) : space?.machine ?? null;
  return { cwd: pane?.cwd || f?.cwd || space?.folder, on };
}
// Reads write nothing under .git, so they can't wake the Changes panel's folder watch.
const READ = ["--no-optional-locks", "-c", "core.fsmonitor=false"];
const ROW = 20, CHAR = 8;
// Lane colors, WUBRG. Black is a gray so it shows on a dark background.
// shortcut: fixed hex tuned for dark themes; white fades on a light theme, pick from theme() if you use one.
const MANA = ["#f4e9c8", "#4a9ede", "#8f8794", "#e2513a", "#3fae6a"];

export default class History extends View {
  init(_props, cx) {
    this.rows = []; this.out = null; this.error = null;
    this.refresh(cx);
    // shortcut: polls every 5s instead of watching .git; switch to watchFolder if it feels slow or costly.
    cx.timer.every(5000, (cx) => { if (window()?.visible !== false) this.refresh(cx); });
  }

  refresh(cx) {
    if (this.loading) return;
    const { cwd, on } = location();
    this.key = JSON.stringify([cwd, on]);
    if (!cwd) { this.rows = []; this.error = "No folder"; cx.notify(); return; }
    this.loading = true;
    cx.spawn(async (cx) => {
      try {
        const r = await exec("git", [...READ, "log", "--graph", "--all", "--color=never", "-n", "300", FORMAT], { cwd, on });
        const out = r.code === 0 ? r.stdout : null;
        const error = r.code === 0 ? null : (r.stderr.split("\n")[0].replace(/^fatal: /, "") || "git log failed");
        if (out === this.out && error === this.error) return;
        this.out = out; this.error = error; this.rows = out ? parseGraph(out) : [];
        cx.notify();
      } finally { this.loading = false; }
    });
  }

  graph(text, t) {
    return h_flex().flex_none().h_full().font_family(settings().font_family ?? "JetBrains Mono").children([...text].map((ch, i) =>
      div().w(CHAR).flex_none().text_color(MANA[Math.ceil(i / 2) % MANA.length]).child(ch === "*" ? "●" : ch === " " ? "" : ch)));
  }

  row(r, i, t) {
    const el = h_flex().w_full().min_w(0).h(ROW).px(10).gap(6).items_center().child(this.graph(r.graph, t));
    // The message gets the whole line; the hover label shows what still doesn't fit.
    if (r.subject !== undefined) return el.child(div().id(`subject-${i}`).flex_1().min_w(0).truncate().text_color(t.foreground).tooltip(r.subject).child(r.subject));
    if (!r.hash) return el;
    return el.text_size(11).child(div().flex_none().text_color(t.dim).child(r.hash))
      .children(r.refs.map((ref) => div().flex_none().px(4).rounded(4).border_1().border_color(t.border).text_size(10)
        .text_color(ref.startsWith("HEAD") ? t.accent : t.muted).child(ref.replace("HEAD -> ", "→ "))))
      .child(div().flex_1().min_w(0).truncate().text_color(t.dim).child(r.meta));
  }

  render(cx) {
    const t = theme();
    // Live data (focus, spaces) re-renders us: a new folder means another repo.
    const { cwd, on } = location();
    if (JSON.stringify([cwd, on]) !== this.key) this.refresh(cx);
    const commits = this.rows.filter((r) => r.hash).length;
    return v_flex().id("history").size_full().min_h(0).rounded(10).overflow_hidden().bg(t.background).border_1().border_color(t.border).text_color(t.foreground).text_size(13)
      .child(h_flex().h(42).flex_none().px(14).gap(8).items_center().border_b(1).border_color(t.border)
        .child(div().font_semibold().child("History"))
        .child(div().px(5).py(1).rounded(4).border_1().border_color(t.border).text_size(10).text_color(t.muted).child(`${commits} commits`)))
      .child(div().flex_1().min_h(0).relative().py(6).text_size(12)
        .child(v_virtual_list("history-rows", this.rows.length, ROW, (i) => String(i),
          (range) => this.rows.slice(range.start, range.end).map((r, j) => this.row(r, range.start + j, t))).size_full())
        .child(Scrollbar.vertical("history-rows").absolute().inset_0())
        .when(!this.rows.length, (e) => e.child(div().absolute().top(6).px(14).text_color(t.dim).child(this.error ?? "Loading history…"))));
  }
}
