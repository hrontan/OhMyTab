const TAB_KEY = "ohmytab_options_tab";

/**
 * Shows one settings group at a time. Panels stay in the DOM, so the form,
 * its saving and the workflow editor work as before; only visibility changes.
 * Arrow keys, Home and End move between tabs; the choice lasts for the session,
 * and a URL hash such as #workflows opens that tab.
 */
export const initializeTabs = (): void => {
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('#option_tabs [role="tab"]')];
  if (!tabs.length) return;
  const select = (tab: HTMLButtonElement, focus = false) => {
    for (const item of tabs) {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(item.getAttribute("aria-controls") ?? "");
      if (panel) panel.hidden = !selected;
    }
    // The form card holds the other panels; on a panel outside it, hide the empty card.
    const form = document.getElementById("form"), panel = document.getElementById(tab.getAttribute("aria-controls") ?? "");
    if (form && panel) form.hidden = panel.parentElement !== form;
    if (focus) tab.focus();
    try { sessionStorage.setItem(TAB_KEY, tab.id); } catch { /* Remembering the tab is optional. */ }
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", event => {
      const target = event.key === "ArrowRight" ? index + 1 : event.key === "ArrowLeft" ? index - 1
        : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : undefined;
      if (target === undefined) return;
      event.preventDefault();
      select(tabs[(target + tabs.length) % tabs.length]!, true);
    });
  });
  let stored: string | null = null;
  try { stored = sessionStorage.getItem(TAB_KEY); } catch { /* Fall back to the first tab. */ }
  const hash = globalThis.location?.hash.slice(1);
  select(tabs.find(tab => hash && tab.id === "tab_" + hash) ?? tabs.find(tab => tab.id === stored) ?? tabs[0]!);
};
