import { View, div } from "gpui-kit";
import { v_flex, h_flex, Scrollbar } from "gpui-base";
import { spaces, panes, focused, exec, theme, window } from "herdr";
import { ARGS, summarize } from "./prs.js";

// Same repo the Changes and History panels show: the focused terminal's folder, on its machine.
function location() {
  const space = spaces().find((s) => s.active), f = focused();
  const pane = f?.pane ? panes().find((p) => p.pane === f.pane) : null;
  const on = f?.pane === null ? (f.terminal?.includes("/") ? f.terminal.split("/")[0] : null) : space?.machine ?? null;
  return { cwd: pane?.cwd || f?.cwd || space?.folder, on };
}
// Mana palette, as in my-history and my-toast.
const GREEN = "#3fae6a", RED = "#e2513a", BLUE = "#4a9ede";
const CHECKS = { pass: [GREEN, "checks pass"], fail: [RED, "checks fail"], pending: [BLUE, "checks running"] };
const REVIEW = { approved: [GREEN, "approved"], changes: [RED, "changes requested"], waiting: [null, "review waiting"] };

export default class Prs extends View {
  init(_props, cx) {
    this.rows = []; this.out = null; this.error = null;
    this.refresh(cx);
    // shortcut: gh calls GitHub's API, so poll once a minute (plus repo changes and ↻); webhooks would be instant.
    cx.timer.every(60000, (cx) => { if (window()?.visible !== false) this.refresh(cx); });
  }

  refresh(cx) {
    if (this.loading) return;
    const { cwd, on } = location();
    this.key = JSON.stringify([cwd, on]);
    if (!cwd) { this.rows = []; this.error = "No folder"; cx.notify(); return; }
    this.loading = true;
    cx.spawn(async (cx) => {
      try {
        const r = await exec("gh", ARGS, { cwd, on });
        const out = r.code === 0 ? r.stdout : null;
        const error = r.code === 0 ? null : (r.stderr.trim().split("\n")[0] || "gh pr list failed");
        if (out === this.out && error === this.error) return;
        this.out = out; this.error = error;
        try { this.rows = out ? summarize(JSON.parse(out)) : []; } catch { this.rows = []; this.error = "Couldn't read gh's answer"; }
        cx.notify();
      } catch (e) {
        // exec itself failed (gh missing from Herdr's PATH, say): say so instead of loading forever.
        this.out = null; this.rows = []; this.error = `Couldn't run gh: ${e?.message ?? e}`;
        cx.notify();
      } finally { this.loading = false; }
    });
  }

  // Opens on this computer even for a remote space: the browser is here.
  // shortcut: Linux and macOS only; Windows would need `cmd /c start`.
  open(url) {
    exec(window()?.platform === "macos" ? "open" : "xdg-open", [url]);
  }

  tag(text, color, t) {
    return div().flex_none().px(4).rounded(4).border_1().border_color(color ?? t.border).text_size(10).text_color(color ?? t.muted).child(text);
  }

  row(r, t) {
    const checks = CHECKS[r.checks], review = REVIEW[r.review];
    return v_flex().id(`pr-${r.number}`).flex_none().px(10).py(6).gap(3).rounded(7).cursor_pointer()
      .hover((s) => s.bg(t.hover)).on_click(() => this.open(r.url))
      .child(h_flex().gap(6).items_center().min_w(0)
        .child(div().flex_none().text_color(t.dim).child(`#${r.number}`))
        .child(div().id(`pr-title-${r.number}`).flex_1().min_w(0).truncate().tooltip(r.title).child(r.title))
        .when(r.draft, (el) => el.child(this.tag("Draft", null, t)))
        .when(r.conflict, (el) => el.child(this.tag("Conflict", RED, t))))
      .child(h_flex().gap(6).items_center().min_w(0).text_size(11).text_color(t.dim)
        .child(div().flex_1().min_w(0).truncate().child(`${r.branch} · ${r.author}`))
        .when(Boolean(checks), (el) => el.child(h_flex().flex_none().gap(4).items_center()
          .child(div().size(7).rounded(4).bg(checks[0])).child(checks[1])))
        .when(Boolean(review), (el) => el.child(div().flex_none().text_color(review[0] ?? t.dim).child(review[1]))));
  }

  render(cx) {
    const t = theme();
    // Live data (focus, spaces) re-renders us: a new folder means another repo.
    const { cwd, on } = location();
    if (JSON.stringify([cwd, on]) !== this.key) this.refresh(cx);
    const empty = this.error ?? (this.out === null ? "Loading pull requests…" : "No open pull requests");
    return v_flex().id("prs").size_full().min_h(0).rounded(10).overflow_hidden().bg(t.background).border_1().border_color(t.border).text_color(t.foreground).text_size(13)
      .child(h_flex().h(42).flex_none().px(14).gap(8).items_center().border_b(1).border_color(t.border)
        .child(div().font_semibold().child("Pull requests"))
        .child(div().px(5).py(1).rounded(4).border_1().border_color(t.border).text_size(10).text_color(t.muted).child(`${this.rows.length} open`))
        .child(div().flex_1())
        .child(div().id("prs-refresh").px(6).rounded(4).text_color(t.dim).cursor_pointer().hover((s) => s.bg(t.hover).text_color(t.foreground))
          .tooltip("Refresh").on_click((_e, cx) => this.refresh(cx)).child("↻")))
      .child(div().flex_1().min_h(0).relative()
        .child(v_flex().id("prs-list").absolute().inset_0().overflow_y_scroll().p(6).gap(2).children(this.rows.map((r) => this.row(r, t)))
          .when(!this.rows.length, (e) => e.child(div().p(8).text_color(t.dim).child(empty))))
        .child(Scrollbar.vertical("prs-list").absolute().inset_0()));
  }
}
