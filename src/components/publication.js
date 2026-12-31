import { OWNER } from "../site.js";
import { escapeHtml } from "./escape-html.js";

function author(name) {
  const bare = name.endsWith("*") ? name.slice(0, -1) : name;
  if (bare !== OWNER) return escapeHtml(name);
  return `<strong>${escapeHtml(bare)}</strong>${name.slice(bare.length)}`;
}

export function publication({ title, authors, venue, year, links }) {
  const note = authors.some((name) => name.endsWith("*"))
    ? " · * equal contribution"
    : "";
  const anchors = Object.entries(links).map(
    ([label, href]) =>
      `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`
  );

  return `<article class="publication">
  <h3 class="publication-title">${escapeHtml(title)}</h3>
  <p class="publication-meta">
    ${authors.map(author).join(", ")}<br>
    <small>${escapeHtml(venue)} · ${year}${note}</small>
  </p>
  <p class="publication-links">
    ${anchors.join(" ·\n    ")}
  </p>
</article>`;
}
