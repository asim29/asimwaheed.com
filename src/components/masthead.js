import { EMAIL, OWNER } from "../site.js";
import { contactLinks } from "./contact-links.js";
import { iconLink } from "./icon-link.js";
import { navLinks } from "./nav-links.js";
import { themeToggle } from "./theme-toggle.js";

export function masthead(route) {
  const [email, ...profiles] = contactLinks;
  const links = navLinks(route);

  return `<header class="masthead">
  <div class="masthead-top">
    <div class="masthead-left">
      <a class="masthead-name" href="/">${OWNER}</a>
    </div>

    <div class="masthead-right">
      <span class="email-icon">
        ${iconLink(email)}
      </span>
      ${profiles.map(iconLink).join("\n")}
      ${themeToggle()}
    </div>
  </div>

  <nav class="masthead-nav" aria-label="Primary">
    ${links}
  </nav>

  <div class="masthead-menu">
    <details class="menu-details">
      <summary class="menu-summary">
        <span class="menu-label">Menu</span>
        <span class="menu-close">×</span>
      </summary>

      <nav class="menu-panel" aria-label="Mobile primary">
        ${links}
        <div class="menu-contact">
          <a href="mailto:${EMAIL}">${EMAIL}</a>
        </div>
      </nav>
    </details>
  </div>
</header>`;
}
