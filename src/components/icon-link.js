import { icon } from "./icon.js";

export function iconLink({ href, label, shapes }) {
  const external = href.startsWith("http")
    ? ' target="_blank" rel="noopener noreferrer"'
    : "";

  return `<a class="icon-link" href="${href}" aria-label="${label}"${external}>
  ${icon(shapes)}
</a>`;
}
