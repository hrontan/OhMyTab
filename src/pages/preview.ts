import { operationReasonKeys } from "../ui/operation-reasons";
import { myBrowser } from "../browser/browser-api";
import { initializePageText, message, sendPageRequest, setText as text } from "./page-runtime";
import type { PreviewPlan, PreviewRow } from "../operations/operation-plan";
const reasonKeys: Record<string, string> = { ...operationReasonKeys, extract: "previewReasonExtract" };
// The return button stays usable after the plan is settled.
const buttons = (disabled: boolean) => document.querySelectorAll<HTMLButtonElement>("button").forEach(button => { if (button.id !== "return") button.disabled = disabled; });
const reasons = (row: PreviewRow) => [row.reasons.map(reason => message(reason === "urlRule" && row.ruleNames?.length ? "workflowReasonURL" : reasonKeys[reason] ?? "previewReasonAction")).join(", "), ...(row.ruleNames ?? [])].filter(Boolean).join(" — ");
// Browser IDs mean nothing to people: windows are numbered in scope order and the
// requesting window is marked. The IDs stay in a tooltip for bug reports.
const windowLabel = (plan: PreviewPlan, windowId: number) => {
  const position = plan.windowIds.indexOf(windowId) + 1;
  return message("previewWindow", String(position || "?")) + (windowId === plan.originWindowId ? " " + message("previewThisWindow") : "");
};
const render = (plan: PreviewPlan) => {
  text("#scope", message("previewScope", String(plan.windowIds.length)) + " — " + message("previewOrigin") + ": " + (plan.originTitle || "#" + plan.originId));
  text("#count", message("previewCount") + ": " + plan.targets.length);
  const targets = document.querySelector("#targets")!;
  for (const row of plan.targets) {
    const tr = document.createElement("tr"), tab = document.createElement("td"), reason = document.createElement("td");
    const title = document.createElement("strong"), url = document.createElement("div"), place = document.createElement("div");
    title.textContent = row.title || row.url;
    url.className = "url"; url.textContent = row.url;
    place.className = "url"; place.textContent = windowLabel(plan, row.windowId);
    tab.title = "tab " + row.id + " / window " + row.windowId;
    tab.append(title, url, place);
    reason.textContent = reasons(row); tr.append(tab, reason); targets.appendChild(tr);
  }
  const excluded = document.querySelector("#excluded")!;
  for (const row of plan.excluded) {
    const li = document.createElement("li"); li.textContent = (row.title || row.url) + ": " + reasons(row);
    li.title = "tab " + row.id + " / window " + row.windowId; excluded.appendChild(li);
  }
};
// Activates the requesting tab, then closes this page.
const returnToOrigin = async (plan: PreviewPlan) => {
  try {
    // Both browsers' tabs APIs return promises with these arguments.
    const tabs = myBrowser.tabs as typeof chrome.tabs;
    // The operation may have moved the tab (e.g. consolidated windows): focus its window too.
    const origin = await tabs.update(plan.originId, { active: true });
    if (origin?.windowId != null) await (myBrowser.windows as typeof chrome.windows).update(origin.windowId, { focused: true });
    const own = await tabs.getCurrent();
    if (own?.id != null) await tabs.remove(own.id);
  } catch {
    // The requesting tab may be gone; this page then simply stays open.
  }
};
document.addEventListener("DOMContentLoaded", async () => {
  buttons(true);
  initializePageText("previewTitle");
  const token = new URL(location.href).searchParams.get("token");
  const request = async (type: string) => {
    const reply = await sendPageRequest({ type, token }, "Preview unavailable");
    return reply as { ok: boolean; status?: string; plan?: PreviewPlan };
  };
  let expiryTimer: ReturnType<typeof setTimeout> | undefined, countdown: ReturnType<typeof setInterval> | undefined;
  let plan: PreviewPlan | undefined;
  const settle = () => { clearTimeout(expiryTimer); clearInterval(countdown); text("#expiry", ""); };
  const offerReturn = () => { const back = document.querySelector<HTMLButtonElement>("#return"); if (back && plan) { back.hidden = false; back.disabled = false; } };
  const finish = async (type: "confirm" | "cancel") => {
    buttons(true); text("#status", message(type === "confirm" ? "previewChecking" : "previewCancelled"));
    try {
      const reply = await request("preview:" + type);
      // The plan is kept while another operation runs; let the user try again.
      if (reply.status === "busy") { buttons(false); text("#status", message("workflowError_busy")); return; }
      settle();
      const key = reply.ok ? type === "confirm" ? "previewComplete" : "previewCancelled" : reply.status === "stale" ? "previewStale" : reply.status === "failed" ? "previewFailed" : "previewExpired";
      text("#status", message(key));
      offerReturn();
    } catch { settle(); text("#status", message("previewExpired")); }
  };
  document.querySelector("#confirm")!.addEventListener("click", () => { void finish("confirm"); });
  document.querySelector("#cancel")!.addEventListener("click", () => { void finish("cancel"); });
  document.querySelector("#return")?.addEventListener("click", () => { if (plan) void returnToOrigin(plan); });
  try {
    const reply = await request("preview:get");
    if (!reply.ok || !reply.plan) throw new Error("Preview expired");
    plan = reply.plan;
    render(plan); buttons(false);
    document.querySelector<HTMLButtonElement>("#confirm")!.disabled = plan.targets.length === 0;
    const expiresAt = plan.expiresAt;
    const tick = () => text("#expiry", message("previewExpiresIn", String(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)))));
    tick(); countdown = setInterval(tick, 1000);
    expiryTimer = setTimeout(() => { settle(); buttons(true); text("#status", message("previewExpired")); offerReturn(); }, Math.max(0, expiresAt - Date.now()));
  } catch { buttons(true); text("#status", message("previewExpired")); }
});
