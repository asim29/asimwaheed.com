// Applies a stored theme choice and handles the toggle. Load it as a plain
// blocking script in <head>: deferred, it would let the default theme paint first
// and then repaint. Clicks are delegated from `document` because the button does
// not exist yet when this runs.
//
// With no stored choice nothing is written, so the page follows
// prefers-color-scheme. Setting data-theme-controls is what reveals the toggle in
// CSS, so the control only appears once it can work.
(() => {
  const STORAGE_KEY = "theme";
  const root = document.documentElement;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") root.dataset.theme = stored;
  } catch {}

  root.dataset.themeControls = "ready";

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    if (!event.target.closest("[data-theme-toggle]")) return;

    const isDark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = isDark ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  });
})();
