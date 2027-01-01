import { shape } from "./icon.js";
import { perforation } from "./perforation.js";

function wave(y) {
  return `<path d="M2 ${y}c5 0 7 4 12 4s7-4 12-4s7 4 12 4s7-4 12-4s7 4 12 4" />`;
}

/** A postage stamp with a round postmark and its wavy cancellation lines. */
export function postage() {
  const edge = perforation(66, 6, { across: 7, down: 9, tooth: 3, notch: 3 });

  return `<svg class="postage" width="96" height="52.2857" viewBox="0 4 112 61" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="${edge}" />
  <rect x="71" y="11" width="35" height="47" fill="currentColor" fill-opacity="0.07" />
  <g transform="translate(80.5 24) scale(0.875)" stroke-width="1.6">
  ${shape("send")}
  </g>
  <circle cx="66" cy="34.5" r="19" />
  ${[20.5, 26.5, 32.5, 38.5, 44.5].map(wave).join("\n  ")}
</svg>`;
}
