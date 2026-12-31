import { EMAIL, LAST_UPDATED } from "../site.js";
import { icon } from "./icon.js";

const PROFILES = [
  {
    label: "GitHub",
    href: "https://www.github.com/asim29",
    mark: "brand-github",
  },
  {
    label: "Google Scholar",
    href: "https://scholar.google.com/citations?user=PgPuHyQAAAAJ",
    mark: "school",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/asim-waheed97/",
    mark: "brand-linkedin",
  },
];

function profile({ label, href, mark }) {
  return `<li><a href="${href}" target="_blank" rel="noopener noreferrer">${icon(mark)}<span>${label}</span></a></li>`;
}

export function footer() {
  return `<footer class="footer">
  <a class="footer-email" href="mailto:${EMAIL}">${icon("mail")}<span>${EMAIL}</span></a>
  <div class="footer-aside">
    <ul class="footer-links">
      ${PROFILES.map(profile).join("\n")}
    </ul>
    <p class="footer-meta">Last updated: ${LAST_UPDATED}</p>
  </div>
</footer>`;
}
