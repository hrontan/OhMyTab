// Test-only: captures the extension's own event handlers so scenarios can invoke them.
const api = globalThis.browser ?? globalThis.chrome;
const hooks = globalThis.__ohmy = {};
const capture = (event, name) => {
  if (!event) return;
  const add = event.addListener.bind(event);
  event.addListener = fn => { hooks[name] = fn; return add(fn); };
};
for (const ns of [globalThis.chrome, globalThis.browser]) {
  if (!ns) continue;
  capture(ns.action?.onClicked, "action");
  capture(ns.commands?.onCommand, "command");
  capture(ns.contextMenus?.onClicked, "menu");
}
api.runtime.onMessage.addListener((message, _sender, respond) => {
  if (!message || !message.__ohmy) return;
  globalThis.__ohmyRun(message.__ohmy).then(respond, error => respond({ name: message.__ohmy, ok: false, error: String(error?.stack ?? error) }));
  return true;
});
