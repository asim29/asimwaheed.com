import { icon } from "./icon.js";

export function themeToggle() {
  return `<button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch between light and dark theme">
  ${icon("contrast-filled")}
</button>`;
}
