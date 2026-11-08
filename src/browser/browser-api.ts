export type TabType = chrome.tabs.Tab | browser.tabs.Tab;
export type WindowType = chrome.windows.Window | browser.windows.Window;
type KeyValueMap = Record<string, unknown>;
export type StorageArea = "sync" | "local";
let myBrowser: typeof chrome | typeof browser;
/// #if BROWSER === "chrome"
myBrowser = chrome;
/// #else
myBrowser = browser;
/// #endif

// One read path: `query` is either defaults (missing keys take these values) or a key list.
const readStorage = async (query: KeyValueMap | string[], area: StorageArea): Promise<KeyValueMap> => {
  let result: KeyValueMap;
  /// #if BROWSER === "chrome"
  result = await new Promise<KeyValueMap>((resolve, reject) => {
    chrome.storage[area].get(query, data => {
      const error = chrome.runtime?.lastError;
      if (error) reject(new Error(error.message || "Storage read failed"));
      else resolve(data);
    });
  });
  /// #else
  result = await browser.storage[area].get(query);
  /// #endif
  return result;
};
export const getStorage = async <KVMap extends KeyValueMap>(defaults: KVMap, area: StorageArea = "sync"): Promise<KVMap> =>
  await readStorage(defaults, area) as KVMap;
export const setStorage = async (values: KeyValueMap, area: StorageArea = "sync"): Promise<void> => {
  /// #if BROWSER === "chrome"
  await new Promise<void>((resolve, reject) => {
    chrome.storage[area].set(values, () => {
      const error = chrome.runtime?.lastError;
      if (error) reject(new Error(error.message || "Storage write failed"));
      else resolve();
    });
  });
  /// #else
  await browser.storage[area].set(values);
  /// #endif
};
export const removeStorage = async (keys: string[], area: StorageArea = "sync"): Promise<void> => {
  /// #if BROWSER === "chrome"
  await new Promise<void>((resolve, reject) => {
    chrome.storage[area].remove(keys, () => {
      const error = chrome.runtime?.lastError;
      if (error) reject(new Error(error.message || "Storage removal failed"));
      else resolve();
    });
  });
  /// #else
  await browser.storage[area].remove(keys);
  /// #endif
};
export const getStorageKeys = (keys: string[], area: StorageArea = "sync"): Promise<Record<string, unknown>> => readStorage(keys, area);
export { myBrowser };

export type ScopeType = "win" | "all";
