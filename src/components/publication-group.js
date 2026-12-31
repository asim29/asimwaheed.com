import { publication } from "./publication.js";

export function publicationGroup(heading, papers) {
  const newestFirst = papers.toSorted((a, b) => b.year - a.year);

  return `<section class="publication-group">
  <h2 class="publication-group-heading">${heading}</h2>

  ${newestFirst.map(publication).join("\n\n")}
</section>`;
}
