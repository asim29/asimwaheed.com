import { EMAIL, LAST_UPDATED, OWNER } from "../site.js";
import { contactLinks } from "./contact-links.js";
import { iconLink } from "./icon-link.js";

export function footer() {
  return `<footer class="footer">
  <h2 class="footer-heading">Contact</h2>
  <p class="footer-contact">
    For research, consulting, or a quick question, reach me at
    <a href="mailto:${EMAIL}">${EMAIL}</a>.
  </p>

  <div class="footer-links">
    ${contactLinks.map(iconLink).join("\n")}
  </div>

  <p class="footer-meta">Last updated: ${LAST_UPDATED} / ${OWNER}</p>
</footer>`;
}
