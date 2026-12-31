import { icon } from "./icon.js";

export function themeToggle() {
  const shapes = `<circle cx="12" cy="12" r="10" />
  <path d="M12 18a6 6 0 0 0 0-12v12z" />`;

  return `<button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch between light and dark theme">
  ${icon(shapes)}
</button>`;
}
