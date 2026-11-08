import type { TabType, WindowType } from "../browser/browser-api";
import type { SettingType } from "../settings/setting";
export const PREVIEW_TTL_MS = 60_000;
export type PreviewRow = { id: number; windowId: number; title: string; url: string; reasons: string[]; ruleIds?: string[]; ruleNames?: string[] };
// originTitle is display only; matching uses the IDs and the fingerprint.
export type PreviewPlan = { token: string; expiresAt: number; originId: number; originTitle: string; originWindowId: number; windowIds: number[]; targets: PreviewRow[]; excluded: PreviewRow[] };
export const previewRow = (tab: TabType, reasons: string[]): PreviewRow => {
  if (tab.id == null || tab.windowId == null) throw new Error("Preview tab identity unavailable");
  return { id: tab.id, windowId: tab.windowId, title: tab.title ?? "", url: tab.url ?? "", reasons: [...new Set(reasons)] };
};
// Chrome reports a started navigation only through pendingUrl until it commits.
export const pendingUrl = (tab: TabType) => {
  const pending = "pendingUrl" in tab ? (tab.pendingUrl as string | undefined) ?? null : null;
  return pending === tab.url ? null : pending;
};
// Fields no operation step changes; a change means the tab is no longer the planned page.
export const tabIdentity = (tab: TabType) => JSON.stringify([tab.url, pendingUrl(tab), tab.pinned, tab.incognito,
  "cookieStoreId" in tab ? tab.cookieStoreId : null]);
// Title, audible and discarded change constantly on busy tabs (unread counts,
// media, memory saver). They are bound only when the planned steps read them.
export type FingerprintFields = { title: boolean; audible: boolean; discarded: boolean };
export const ALL_FINGERPRINT_FIELDS: FingerprintFields = { title: true, audible: true, discarded: true };
export const actionFingerprintFields = (setting: SettingType): FingerprintFields =>
  ({ title: setting.sorttab && setting.sortkey === "title", audible: setting.protect_audible, discarded: setting.refresh });
// Active changes when the preview opens. All fields that affect eligibility,
// ordering, session identity or operation selection remain bound to the snapshot.
const tabState = (tab: TabType, fields: FingerprintFields) => [tab.id, tab.windowId, tab.index, tab.url, pendingUrl(tab), tab.pinned,
  tab.incognito, "cookieStoreId" in tab ? tab.cookieStoreId : null,
  fields.audible ? tab.audible : null, "groupId" in tab ? tab.groupId : null,
  fields.discarded ? tab.discarded : null, fields.title ? tab.title : null];
export const previewFingerprint = (tabs: TabType[], windows: WindowType[], setting: SettingType, origin: TabType,
  fields: FingerprintFields = ALL_FINGERPRINT_FIELDS) =>
  JSON.stringify({ tabs: [...tabs].sort((a,b) => (a.id ?? -1) - (b.id ?? -1)).map(tab => tabState(tab, fields)),
    windows: windows.map(window => [window.id, window.incognito]).sort((a,b) => Number(a[0]) - Number(b[0])),
    setting, origin: tabState(origin, fields) });
export const isLivePreview = (plan: PreviewPlan, token: unknown, now = Date.now()) =>
  token === plan.token && now < plan.expiresAt;
