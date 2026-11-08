import { afterEach, beforeEach, expect, test, vi } from "vitest";

class Element {
  attributes: Record<string, string> = {}; hidden = false; tabIndex = 0; focused = false; parentElement: Element | null = null;
  listeners: Record<string, ((event: { key: string; preventDefault: () => void }) => void)[]> = {};
  constructor(public id: string, controls?: string) { if (controls) this.attributes["aria-controls"] = controls; }
  setAttribute(name: string, value: string) { this.attributes[name] = value; }
  getAttribute(name: string) { return this.attributes[name] ?? null; }
  addEventListener(name: string, listener: (event: { key: string; preventDefault: () => void }) => void) { (this.listeners[name] ??= []).push(listener); }
  focus() { this.focused = true; }
  emit(name: string, key = "") { for (const listener of this.listeners[name] ?? []) listener({ key, preventDefault: () => {} }); }
}
const names = ["general", "menus", "workflows"];
let tabs: Element[], panels: Map<string, Element>, stored: Map<string, string>, form: Element;
const install = (hash = "") => {
  tabs = names.map(name => new Element("tab_" + name, "panel_" + name));
  panels = new Map(names.map(name => ["panel_" + name, new Element("panel_" + name)]));
  // Like options.html: the workflows panel sits outside the settings form.
  form = new Element("form");
  for (const [id, panel] of panels) panel.parentElement = id === "panel_workflows" ? null : form;
  vi.stubGlobal("document", {
    querySelectorAll: () => tabs,
    getElementById: (id: string) => id === "form" ? form : panels.get(id) ?? null,
  });
  vi.stubGlobal("location", { hash });
  vi.stubGlobal("sessionStorage", { getItem: (key: string) => stored.get(key) ?? null, setItem: (key: string, value: string) => { stored.set(key, value); } });
};
const visible = () => names.filter(name => !panels.get("panel_" + name)!.hidden);
beforeEach(() => { vi.resetModules(); stored = new Map(); });
afterEach(() => vi.unstubAllGlobals());

test("the first tab is shown by default and only one panel is visible", async () => {
  install(); (await import("../../src/options/options-tabs.ts")).initializeTabs();
  expect(visible()).toEqual(["general"]);
  expect(tabs.map(tab => [tab.attributes["aria-selected"], tab.tabIndex])).toEqual([["true", 0], ["false", -1], ["false", -1]]);
});
test("clicking and arrow keys switch panels; the choice is remembered for the session", async () => {
  install(); (await import("../../src/options/options-tabs.ts")).initializeTabs();
  tabs[1]!.emit("click"); expect(visible()).toEqual(["menus"]);
  tabs[1]!.emit("keydown", "ArrowRight"); expect(visible()).toEqual(["workflows"]); expect(tabs[2]!.focused).toBe(true);
  tabs[2]!.emit("keydown", "ArrowRight"); expect(visible()).toEqual(["general"]);
  tabs[0]!.emit("keydown", "End"); expect(visible()).toEqual(["workflows"]);
  vi.resetModules(); install(); (await import("../../src/options/options-tabs.ts")).initializeTabs();
  expect(visible()).toEqual(["workflows"]);
});
test("a URL hash opens its tab", async () => {
  install("#menus"); (await import("../../src/options/options-tabs.ts")).initializeTabs();
  expect(visible()).toEqual(["menus"]);
});
test("the settings form card is hidden while a panel outside it is shown", async () => {
  install(); (await import("../../src/options/options-tabs.ts")).initializeTabs();
  expect(form.hidden).toBe(false);
  tabs[2]!.emit("click"); expect(form.hidden).toBe(true);
  tabs[0]!.emit("click"); expect(form.hidden).toBe(false);
});
