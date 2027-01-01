import { groupId, publicationGroup } from "./publication-group.js";

// Thumbnails in the first view of the tab that opens first.
const IN_FIRST_VIEW = 3;

// The sloped left end of a tab; the right end is its mirror image.
const END = "M0 44.5C6.5 44.5 9 41 10.5 35L17 9C18.6 3 22 .5 28 .5";

function tabEnd(side) {
  return `<svg class="folder-tab-end ${side}" width="28" height="44" viewBox="0 0 28 44" preserveAspectRatio="none" aria-hidden="true">
  <path class="folder-tab-fill" d="${END}V45H0Z" />
  <path class="folder-tab-line" d="${END}" vector-effect="non-scaling-stroke" />
</svg>`;
}

function tab({ heading }, index) {
  const id = `tab-${groupId(heading)}`;
  return `<input type="radio" name="publication-group" id="${id}"${index ? "" : " checked"}>
<label class="folder-tab" for="${id}">${tabEnd("left")}<span class="folder-tab-label">${heading}</span>${tabEnd("right")}</label>`;
}

/** A folder with one tab for each group, the first one open. */
export function publicationFolder(groups) {
  const panels = groups.map(({ heading, papers }, index) =>
    publicationGroup(heading, papers, { eager: index ? 0 : IN_FIRST_VIEW })
  );

  return `<div class="folder">
  <fieldset class="folder-tabs">
    <legend class="sr-only">Show</legend>
    ${groups.map(tab).join("\n")}
  </fieldset>
  <div class="folder-body">
${panels.join("\n\n")}
  </div>
</div>`;
}
