// Card-style notifications: the agent's MTG character, a status-colored edge, title and body.
// Same props as Herdr's toast ({ title, body, level, icon, action, timeout, overlay });
// click runs the action (e.g. go to the agent) and dismisses it.

import { View, div, image } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { props, closeOverlay, run, theme, agents, panes } from "herdr";
import { assignChars, charPath } from "./chars.js";

// Stripe colors from the mana palette (same hexes as my-history's lanes): green finished, red needs you, blue working.
const MANA = { done: "#3fae6a", blocked: "#e2513a", working: "#4a9ede" };
const LEVEL = { error: "blocked", warning: "working", success: "done" };

// The agent a notification is about, from its click action's args.
// Herdr's own agent notices carry action { name: "agent.focus", args: { terminal } }.
function agentOf(action) {
  const a = action?.args ?? {};
  const pane = a.pane ? panes().find((p) => p.pane === a.pane) : null;
  return a.terminal ?? a.address ?? pane?.terminal ?? null;
}

export default class Toast extends View {
  render(cx) {
    const t = theme();
    const p = props() ?? {};
    const login = /^([a-z0-9][a-z0-9_.-]{0,31}) needs login; run hc machine login \1$/.exec(p.body ?? "");
    const command = login ? `hc machine login ${login[1]}` : null;
    const text = (value) => p.fitHeight
      ? div().child(value)
      : div().truncate().child(typeof value === "string" ? value.split("\n", 1)[0] : value);
    const address = agentOf(p.action);
    const chars = assignChars(agents().map((a) => a.address));
    // Herdr posts its agent notices as level info, titled "<agent> finished" / "<agent> needs you".
    const kind = / needs you$/.test(p.title ?? "") ? "blocked" : / finished$/.test(p.title ?? "") ? "done" : LEVEL[p.level];
    const edge = MANA[kind] ?? t.accent;
    // The agent's character when we know the agent; else Herdr's icon; else a colored dot.
    const pic = address && chars.has(address)
      ? image(charPath(chars.get(address))).w(40).h(40).flex_none()
      : p.icon ? image(p.icon).w(18).h(18).flex_none() : div().size(8).rounded(4).flex_none().bg(edge);
    return h_flex()
      .id("toast")
      .when(p.fitHeight, (el) => el.w_full().min_h(70).flex_none().py(12))
      .when(!p.fitHeight, (el) => el.size_full())
      .pl(14)
      .pr(18)
      .gap(12)
      .items_center()
      .bg(t.popover)
      .border_l(4)
      .border_color(edge)
      .cursor_pointer()
      .hover((s) => s.bg(t.hover))
      .on_click(() => {
        if (p.action?.name) run(p.action.name, p.action.args ?? {});
        closeOverlay(p.overlay);
      })
      .child(pic)
      .child(
        v_flex()
          .flex_1()
          .overflow_hidden()
          .child(text(login ? `${login[1]} needs a login: run` : p.title ?? "").font_semibold().text_size(13).text_color(t.foreground))
          .when(!login && Boolean(p.body), (el) => el.child(text(p.body).text_size(12).text_color(t.muted)))
          .when(Boolean(login), (el) => el.child(h_flex().gap(8).items_center()
            .child(div().flex_1().min_w(0).truncate().tooltip(command).text_size(12).text_color(t.muted).child(command))
            .child(div().id("toast-login-copy").flex_none().px(6).py(3).rounded(4).bg(t.raised)
              .text_size(12).text_color(t.foreground).cursor_pointer().hover(s => s.bg(t.hover))
              .on_click((_e, cx) => { cx.stop_propagation(); cx.write_to_clipboard(command); this.copied = true; cx.notify(); })
              .child(this.copied ? "Copied" : "Copy")))),
      );
  }
}
