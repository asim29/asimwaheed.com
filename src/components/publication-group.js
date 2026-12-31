import { publication } from "./publication.js";

export function groupId(heading) {
  return heading.toLowerCase().replaceAll(" ", "-");
}

/** One tab's worth of the folder. The first `eager` thumbnails load at once. */
export function publicationGroup(heading, papers, { eager = 0 } = {}) {
  const newestFirst = papers.toSorted((a, b) => b.year - a.year);
  const items = newestFirst.map(
    (paper, index) =>
      `<li>\n${publication(paper, { eager: index < eager })}\n</li>`
  );
  const count = `${papers.length} ${papers.length === 1 ? "paper" : "papers"}`;

  return `<section class="publication-group ${groupId(heading)}">
  <h2 class="sr-only">${heading}</h2>
  <div class="folder-file">
    <ol class="publication-list">
${items.join("\n")}
    </ol>
  </div>
  <p class="folder-foot">${count}</p>
</section>`;
}
