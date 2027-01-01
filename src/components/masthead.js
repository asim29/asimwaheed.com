import { EMAIL, OWNER } from "../site.js";
import { icon } from "./icon.js";
import { navLinks } from "./nav-links.js";
import { themeToggle } from "./theme-toggle.js";

export function masthead(route) {
  const links = navLinks(route);

  return `<header class="masthead">
  <a class="masthead-name" href="/">${OWNER}</a>

  <nav class="masthead-nav" aria-label="Primary">
    ${links}
  </nav>

  ${themeToggle()}

  <div class="masthead-menu">
    <details class="menu-details">
      <summary class="menu-summary">
        <span class="menu-label">Menu</span>
        <span class="menu-close">${icon("x")}</span>
      </summary>

      <nav class="menu-panel" aria-label="Mobile primary">
        ${links}
        <a class="menu-email" href="mailto:${EMAIL}">${EMAIL}</a>
      </nav>
    </details>
  </div>
</header>`;
}
