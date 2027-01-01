import { shape } from "./icon.js";
import { perforation } from "./perforation.js";

/** A small postage stamp with an icon on its face, set beside a heading. */
export function sectionStamp(name) {
  const edge = perforation(0, 0, {
    across: 3,
    down: 3,
    tooth: 3.875,
    notch: 3,
  });

  return `<svg class="section-stamp" width="24" height="24" viewBox="-0.75 -0.75 26 26" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="${edge}" />
  <g transform="translate(3.25 3.25) scale(0.75)" stroke-width="2">
  ${shape(name)}
  </g>
</svg>`;
}
