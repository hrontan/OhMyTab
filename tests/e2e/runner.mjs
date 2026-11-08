const api = globalThis.browser ?? globalThis.chrome;
const isFirefox = typeof globalThis.browser !== "undefined" && !!globalThis.browser.runtime.getBrowserInfo;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const u = (host, path = "") => `http://${host}:8765/${path}`;
const OFF = { preview_before: false, glue: false, depclean: false, sorttab: false, refresh: false, comclose: false,
  rxclose: false, currentonly: false, closelocal: false, grouping: false, urlmatch: false, iconbadge: false,
  protect_domains: "", protect_audible: false, protect_groups: false, duplicate_keep: "last",
  contextmenu1: true, contextmenu1scope: "win", contextmenu4: true, contextmenu4scope: "win", grouping_min: 2, sortkey: "url" };
const settle = async () => {
  for (let i = 0; i < 100; i++) {
    const tabs = await api.tabs.query({});
    if (tabs.every(t => t.status === "complete")) return;
    await sleep(100);
  }
};
// One fresh window holding the given URLs; every other window is closed.
const fresh = async urls => {
  const old = await api.windows.getAll();
  const win = await api.windows.create({ url: urls, focused: true });
  for (const w of old) await api.windows.remove(w.id).catch(() => {});
  await settle();
  return { win, tabs: await windowTabs(win.id) };
};
const windowTabs = async windowId => (await api.tabs.query({ windowId })).sort((a, b) => a.index - b.index);
const settings = async patch => { await api.storage.sync.set({ ...OFF, ...patch }); await sleep(300); };
const host = url => { try { return new URL(url).hostname; } catch { return url; } };
const path = url => { try { const p = new URL(url); return p.hostname + p.pathname; } catch { return url; } };
const check = (results, label, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  results.push({ label, ok, ...(ok ? {} : { actual, expected }) });
};
const scenarios = {
  async dedup() {
    const r = [];
    await settings({ depclean: true });
    const { win, tabs } = await fresh([u("a.test", "1"), u("a.test", "1"), u("b.test", "1")]);
    await globalThis.__ohmy.action(tabs[0]);
    check(r, "duplicate closed, others kept", (await windowTabs(win.id)).map(t => path(t.url)), ["a.test/1", "b.test/1"]);
    return r;
  },
  async glue() {
    const r = [];
    await settings({ glue: true });
    const { win, tabs } = await fresh([u("a.test", "1")]);
    const other = await api.windows.create({ url: [u("b.test", "1"), u("c.test", "1")] });
    await settle();
    await globalThis.__ohmy.action(tabs[0]);
    check(r, "all tabs in the origin window", (await windowTabs(win.id)).map(t => host(t.url)), ["a.test", "b.test", "c.test"]);
    check(r, "source window closed", (await api.windows.getAll()).some(w => w.id === other.id), false);
    return r;
  },
  async sort() {
    const r = [];
    await settings({ sorttab: true, sortkey: "url" });
    const { win, tabs } = await fresh([u("c.test", "1"), u("a.test", "2"), u("b.test", "1"), u("a.test", "1")]);
    await globalThis.__ohmy.action(tabs[0]);
    check(r, "sorted by URL", (await windowTabs(win.id)).map(t => path(t.url)), ["a.test/1", "a.test/2", "b.test/1", "c.test/1"]);
    return r;
  },
  async extract() {
    const r = [];
    await settings({});
    const { win, tabs } = await fresh([u("a.test", "1"), u("b.test", "1"), u("a.test", "2"), u("a.test", "3")]);
    await globalThis.__ohmy.menu({ menuItemId: "ohmytab_extract_tabs", editable: false }, tabs[0]);
    const created = (await api.windows.getAll()).filter(w => w.id !== win.id);
    check(r, "one new window", created.length, 1);
    if (created[0]) check(r, "extracted tabs keep their order", (await windowTabs(created[0].id)).map(t => path(t.url)), ["a.test/1", "a.test/2", "a.test/3"]);
    check(r, "other domain stays", (await windowTabs(win.id)).map(t => path(t.url)), ["b.test/1"]);
    return r;
  },
  async closeDomain() {
    const r = [];
    await settings({});
    const { win } = await fresh([u("a.test", "1"), u("b.test", "1"), u("a.test", "2")]);
    await globalThis.__ohmy.command("10_execute_option9_d");
    check(r, "same-domain tabs closed by shortcut", (await windowTabs(win.id)).map(t => path(t.url)), ["b.test/1"]);
    return r;
  },
  async grouping() {
    const r = [];
    if (isFirefox) return [{ label: "grouping is Chrome-only (skipped)", ok: true }];
    await settings({ grouping: true, grouping_min: 2 });
    const { win, tabs } = await fresh([u("a.test", "1"), u("b.test", "1"), u("a.test", "2"), u("b.test", "2"), "file:///etc/hostname", "file:///etc/os-release"]);
    await globalThis.__ohmy.action(tabs[0]);
    const groups = await api.tabGroups.query({ windowId: win.id });
    check(r, "one group per web domain", groups.map(g => g.title).sort(), ["a.test", "b.test"]);
    const after = await windowTabs(win.id);
    check(r, "file:// tabs not grouped", after.filter(t => t.url.startsWith("file:")).map(t => t.groupId), [-1, -1]);
    check(r, "groups first, in title order", after.filter(t => t.groupId !== -1).map(t => host(t.url)), ["a.test", "a.test", "b.test", "b.test"]);
    return r;
  },
  async systemClose() {
    const r = [];
    if (isFirefox) return [{ label: "browser system pages are Chromium-only (skipped)", ok: true }];
    await settings({ comclose: true });
    const { win, tabs } = await fresh([u("a.test", "1")]);
    const ntp = await api.tabs.create({ windowId: win.id, url: "chrome://newtab/", active: true });
    await settle(); await sleep(500);
    const shown = (await api.tabs.get(ntp.id)).url;
    r.push({ label: "new-tab page opened as " + shown, ok: true });
    await globalThis.__ohmy.action(tabs[0]);
    check(r, "active new-tab page closed, web page kept", (await windowTabs(win.id)).map(t => path(t.url)), ["a.test/1"]);
    return r;
  },
  async refresh() {
    const r = [];
    // Chrome for Testing 153 (headless) crashes on tabs.reload of a discarded tab,
    // even without this extension's logic; Edge and Firefox cover this scenario.
    if (/HeadlessChrome/.test(navigator.userAgent) && !/Edg\//.test(navigator.userAgent)) return [{ label: "skipped on Chrome for Testing (browser crash on reloading a discarded tab)", ok: true }];
    await settings({ refresh: true });
    const { win, tabs } = await fresh([u("a.test", "1"), u("b.test", "1"), u("c.test", "1")]);
    for (const tab of tabs.slice(1)) await api.tabs.discard(tab.id);
    const discarded = (await windowTabs(win.id)).filter(t => t.discarded);
    check(r, "two tabs discarded before refresh", discarded.length, 2);
    const ids = discarded.map(t => t.id);
    const started = Date.now();
    await globalThis.__ohmy.action((await windowTabs(win.id)).find(t => !t.discarded));
    const after = await Promise.all(ids.map(id => api.tabs.get(id)));
    check(r, "discarded tabs reloaded and complete", after.map(t => [t.discarded, t.status]), ids.map(() => [false, "complete"]));
    r.push({ label: "refresh finished in " + (Date.now() - started) + " ms", ok: Date.now() - started < 5000 });
    return r;
  },
  async badge() {
    const r = [];
    await settings({ iconbadge: true, iconbadgescope: "all" });
    await fresh([u("a.test", "1"), u("b.test", "1"), u("c.test", "1")]);
    await sleep(800);
    check(r, "badge shows tab count", await api.action.getBadgeText({}), "3");
    await api.storage.sync.set({ iconbadge: false }); await sleep(500);
    return r;
  },
  async previewGroup() {
    if (isFirefox) return { results: [{ label: "grouping is Chrome-only (skipped)", ok: true }] };
    await settings({ preview_before: true, grouping: true, grouping_min: 2 });
    const { win, tabs } = await fresh([u("z.test", "1"), u("z.test", "2"), u("b.test", "1"), u("b.test", "2")]);
    const z = await api.tabs.group({ tabIds: [tabs[0].id, tabs[1].id], createProperties: { windowId: win.id } });
    await api.tabGroups.update(z, { title: "z.test" });
    globalThis.__ohmyWin = win.id;
    await globalThis.__ohmy.action(tabs[0]);
    await settle();
    return { results: [], ui: { page: "preview.html", click: "#confirm" }, next: "previewGroupVerify" };
  },
  async previewGroupVerify() {
    const r = [];
    const after = (await windowTabs(globalThis.__ohmyWin)).filter(t => !t.url.includes("preview.html"));
    const titles = new Map((await api.tabGroups.query({ windowId: globalThis.__ohmyWin })).map(g => [g.id, g.title]));
    check(r, "confirmed: tab order after grouping", after.map(t => (titles.get(t.groupId) ?? "-") + ":" + path(t.url)),
      ["b.test:b.test/1", "b.test:b.test/2", "z.test:z.test/1", "z.test:z.test/2"]);
    return r;
  },
  async previewDedup() {
    await settings({ preview_before: true, depclean: true });
    const { win, tabs } = await fresh([u("a.test", "1"), u("b.test", "1"), u("a.test", "1")]);
    globalThis.__ohmyWin = win.id;
    await globalThis.__ohmy.action(tabs[1]);
    await settle(); await sleep(500);
    const r = [];
    check(r, "dry run closes nothing", (await windowTabs(win.id)).filter(t => t.url.startsWith("http")).length, 3);
    return { results: r, ui: { page: "preview.html", click: "#confirm" }, next: "previewDedupVerify" };
  },
  async previewDedupVerify() {
    const r = [];
    check(r, "confirmed preview closed the duplicate", (await windowTabs(globalThis.__ohmyWin)).filter(t => t.url.startsWith("http")).map(t => path(t.url)), ["b.test/1", "a.test/1"]);
    return { results: r, ui: { page: "preview.html", click: "#return" }, next: "previewReturnVerify" };
  },
  async previewReturnVerify() {
    const r = [];
    const after = await windowTabs(globalThis.__ohmyWin);
    check(r, "return closed the confirmation page", after.some(t => t.url.includes("preview.html")), false);
    check(r, "return activated the requesting tab", path(after.find(t => t.active)?.url ?? ""), "b.test/1");
    return r;
  },
  async undo() {
    await settings({ depclean: true });
    const { win, tabs } = await fresh([u("a.test", "1"), u("b.test", "1"), u("a.test", "1")]);
    globalThis.__ohmyWin = win.id;
    await globalThis.__ohmy.action(tabs[1]);
    const r = [];
    check(r, "duplicate closed before undo", (await windowTabs(win.id)).map(t => path(t.url)), ["b.test/1", "a.test/1"]);
    await api.tabs.create({ windowId: win.id, url: api.runtime.getURL("undo.html") });
    await settle(); await sleep(500);
    return { results: r, ui: { page: "undo.html", click: "#restore_all" }, next: "undoVerify" };
  },
  async undoVerify() {
    const r = [];
    const urls = (await windowTabs(globalThis.__ohmyWin)).filter(t => t.url.startsWith("http")).map(t => path(t.url));
    check(r, "undo restored the closed tab at its index", urls, ["a.test/1", "b.test/1", "a.test/1"]);
    return r;
  },
};
// Firefox hides extension pages from the automation driver; click inside the real page from here.
const clickInPage = async (page, selector) => {
  for (let i = 0; i < 50; i++) {
    const view = api.extension.getViews({ type: "tab" }).find(v => v.location.href.includes(page));
    const button = view?.document.querySelector(selector);
    if (button && !button.disabled) { button.click(); await sleep(2000); return; }
    await sleep(200);
  }
  throw new Error("button not ready: " + page + " " + selector);
};
globalThis.__ohmyRun = async name => {
  if (isFirefox) {
    const out = await runScenario(name);
    const results = [...out.results];
    let step = out;
    while (step.ui) { await clickInPage(step.ui.page, step.ui.click); step = await runScenario(step.next); results.push(...step.results); }
    return { name, results };
  }
  return runScenario(name);
};
const runScenario = async name => {
  try { const value = await scenarios[name](); return Array.isArray(value) ? { name, results: value } : { name, ...value }; }
  catch (error) { return { name, results: [{ label: "scenario threw", ok: false, error: String(error?.stack ?? error) }] }; }
};
globalThis.__ohmyScenarios = Object.keys(scenarios).filter(n => !n.endsWith("Verify"));
