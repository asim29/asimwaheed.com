import { OWNER } from "../site.js";
import { escapeHtml } from "./escape-html.js";

const ARXIV = "https://arxiv.org/abs/";
// A link is labelled with its key, except where the name has its own capitals.
const LABELS = { arxiv: "arXiv", pypi: "PyPI" };

function author(name) {
  const bare = name.endsWith("*") ? name.slice(0, -1) : name;
  if (bare !== OWNER) return escapeHtml(name);
  return `<strong>${escapeHtml(bare)}</strong>${name.slice(bare.length)}`;
}

// The first page of the paper, decorative: the title beside it says what it is.
function sheet(thumbnail, eager) {
  const path = `/images/papers/${thumbnail}`;
  const image = thumbnail
    ? `<img src="${path}-112.webp" srcset="${path}-112.webp 1x, ${path}-224.webp 2x" alt="" width="112" height="145"${eager ? "" : ' loading="lazy"'}>`
    : "";
  return `<span class="publication-thumbnail" aria-hidden="true">${image}</span>`;
}

export function publication(
  { title, authors, venue, shortVenue, year, links, thumbnail },
  { eager = false } = {}
) {
  const note = authors.some((name) => name.endsWith("*"))
    ? " · * equal contribution"
    : "";
  // publications.css stretches this one link over the whole card.
  const cover = links.arxiv ? "arxiv" : "paper";
  const anchors = Object.entries(links).map(([key, href]) => {
    const covering = key === cover ? ' class="publication-cover"' : "";
    return `<a${covering} href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(LABELS[key] ?? key)}</a>`;
  });
  const arxiv = links.arxiv?.startsWith(ARXIV)
    ? `\n  <p class="publication-arxiv">arXiv:${escapeHtml(links.arxiv.slice(ARXIV.length))}</p>`
    : "";

  return `<article class="paper publication" data-year="${year}" data-short-venue="${escapeHtml(shortVenue)}">
  ${sheet(thumbnail, eager)}
  <h3 class="publication-title">${escapeHtml(title)}</h3>
  <p class="publication-meta">
    <span class="publication-authors">${authors.map(author).join(", ")}</span><br>
    <small>${escapeHtml(venue)} · ${year}${note}</small>
  </p>
  <p class="publication-links">
    ${anchors.join(`<span class="publication-separator"> ·</span>\n    `)}
  </p>${arxiv}
</article>`;
}
