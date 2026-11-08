// Usage: node chromium.cjs <extDir> <profileDir> [executablePath]
const { chromium } = require("playwright");
const [ext, profile, executablePath] = process.argv.slice(2);
(async () => {
  const ctx = await chromium.launchPersistentContext(profile, {
    headless: true, ...(executablePath ? { executablePath } : { channel: "chromium" }),
    args: [`--disable-extensions-except=${ext}`, `--load-extension=${ext}`, "--host-resolver-rules=MAP *.test 127.0.0.1", "--no-first-run"],
  });
  let [sw] = ctx.serviceWorkers(); if (!sw) sw = await ctx.waitForEvent("serviceworker", { timeout: 20000 });
  console.log("extension:", sw.url(), "|", await sw.evaluate(() => navigator.userAgent));
  const names = await sw.evaluate(() => globalThis.__ohmyScenarios);
  let failed = 0;
  for (const name of names) {
    let step = name, all = [];
    for (;;) {
      const out = await sw.evaluate(n => globalThis.__ohmyRun(n), step);
      all.push(...out.results);
      if (!out.ui) break;
      const page = ctx.pages().find(p => p.url().includes(out.ui.page));
      if (!page) { all.push({ ok: false, label: "UI page not found: " + out.ui.page }); break; }
      await page.waitForSelector(out.ui.click + ":not([disabled])", { timeout: 10000 });
      // A click may close the page itself (the confirm page's return button).
      await page.click(out.ui.click); await new Promise(r => setTimeout(r, 2000));
      if (!page.isClosed())
      await page.screenshot({ path: require("path").join(process.env.E2E_OUT ?? require("path").dirname(profile), name + "-chromium.png") });
      step = out.next;
    }
    const results = all;
    for (const r of results) { if (!r.ok) failed++; console.log(`${r.ok ? "PASS" : "FAIL"} ${name}: ${r.label}${r.ok ? "" : " " + JSON.stringify({ actual: r.actual, expected: r.expected, error: r.error })}`); }
  }
  console.log(failed ? `${failed} failed` : "all passed");
  await ctx.close();
  process.exitCode = failed ? 1 : 0;
})().catch(e => { console.error("ERR", e.stack); process.exit(1); });
