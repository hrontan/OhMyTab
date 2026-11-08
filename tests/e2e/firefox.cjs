// Usage: node firefox.cjs <extDir> <firefoxBinary>
const http = require("http"), path = require("path");
const puppeteer = require("puppeteer-core");
const [ext, executablePath] = process.argv.slice(2);
let queue = [], waiter;
const result = () => new Promise(resolve => { waiter = resolve; });
http.createServer((q, s) => {
  s.setHeader("access-control-allow-origin", "*");
  if (q.url === "/next") return s.end(queue.shift() ?? "wait");
  let body = ""; q.on("data", d => body += d); q.on("end", () => { s.end("ok"); waiter?.(JSON.parse(body)); });
}).listen(8766, "127.0.0.1");
const run = step => { queue.push(step); return result(); };
(async () => {
  const browser = await puppeteer.launch({ browser: "firefox", executablePath, headless: true, protocol: "webDriverBiDi",
    extraPrefsFirefox: { "network.dns.localDomains": "a.test,b.test,c.test,z.test,base.test", "network.proxy.type": 0, "browser.tabs.warnOnClose": false } });
  console.log("installed", await browser.installExtension(ext), await browser.version());
  const { list } = await run("list");
  let failed = 0;
  for (const name of list) {
    let step = name; const all = [];
    for (;;) {
      const out = await run(step);
      all.push(...out.results);
      if (!out.ui) break;
      await new Promise(r => setTimeout(r, 500));
      const ui = (await browser.pages()).find(p => p.url().includes(out.ui.page));
      if (!ui) { all.push({ ok: false, label: "UI page not found: " + out.ui.page + " in " + (await browser.pages()).map(p => p.url()) }); break; }
      await ui.waitForSelector(out.ui.click + ":not([disabled])", { timeout: 10000 });
      await ui.click(out.ui.click); await new Promise(r => setTimeout(r, 2000));
      await ui.screenshot({ path: path.join(process.env.E2E_OUT ?? __dirname, name + "-firefox.png") });
      step = out.next;
    }
    for (const r of all) { if (!r.ok) failed++; console.log(`${r.ok ? "PASS" : "FAIL"} ${name}: ${r.label}${r.ok ? "" : " " + JSON.stringify({ actual: r.actual, expected: r.expected, error: r.error })}`); }
  }
  queue.push("done");
  console.log(failed ? `${failed} failed` : "all passed");
  await new Promise(r => setTimeout(r, 500)); await browser.close(); process.exit(failed ? 1 : 0);
})().catch(e => { console.error("ERR", e.stack); process.exit(1); });
