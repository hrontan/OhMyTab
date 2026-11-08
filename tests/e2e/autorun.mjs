// Test-only (Firefox): fetch scenario names from the local driver and post results back.
const CONTROL = "http://127.0.0.1:8766/";
(async () => {
  for (;;) {
    try {
      const step = await (await fetch(CONTROL + "next")).text();
      if (step === "done") return;
      if (step === "wait") { await new Promise(r => setTimeout(r, 300)); continue; }
      const out = step === "list" ? { list: globalThis.__ohmyScenarios } : await globalThis.__ohmyRun(step);
      await fetch(CONTROL + "result", { method: "POST", body: JSON.stringify(out) });
    } catch { await new Promise(r => setTimeout(r, 500)); }
  }
})();
