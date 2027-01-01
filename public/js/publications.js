// The publications page's folder. The page is served as a plain stack of every
// paper; this turns each tab's stack into a leaf scroll, one for wide screens and
// one for phones, and keeps the paper in view from one to the other. In print,
// and without script, the stack stays.

import { narrowLeaf } from "./publications/narrow.js";
import { wideLeaf } from "./publications/wide.js";

// Matches the phone breakpoint of publications.css.
const wide = matchMedia("(width > 45rem)");
const panels = [...document.querySelectorAll(".publication-group")];
const leafed = new Map();
const papers = new Map();
const cards = [...document.querySelectorAll(".publication")];
const heights = () => cards.map((card) => card.offsetHeight);
let laidOut = [];
let printing = false;
let size = [innerWidth, innerHeight];

function drop(panel) {
  const leaf = leafed.get(panel);
  if (!leaf) return;
  papers.set(panel, leaf.view.paper());
  leaf.view.destroy();
  leafed.delete(panel);
}

// A hidden tab cannot be measured, so each is arranged when it is shown.
function arrange() {
  size = [innerWidth, innerHeight];
  const make = wide.matches ? wideLeaf : narrowLeaf;
  for (const panel of panels) {
    if (!panel.getClientRects().length) continue;
    if (leafed.get(panel)?.make !== make) drop(panel);
    // Three papers need no scrolling on a wide screen.
    if (wide.matches && panel.querySelectorAll("article").length <= 3) continue;
    const paper = leafed.get(panel)?.view.paper() ?? papers.get(panel) ?? 0;
    if (!leafed.has(panel)) leafed.set(panel, { make, view: make(panel) });
    const { view } = leafed.get(panel);
    if (view.layout(paper)) continue;
    view.destroy();
    leafed.delete(panel);
    papers.set(panel, paper);
  }
  laidOut = heights();
}

for (const tab of document.querySelectorAll(".folder-tabs input")) {
  tab.addEventListener("change", arrange);
}
addEventListener("resize", () => {
  // A phone's address bar changes the height a little as it hides.
  const [width, height] = size;
  if (!wide.matches && innerWidth === width) {
    if (Math.abs(innerHeight - height) < 120) return;
  }
  arrange();
});
// On paper every publication is listed.
addEventListener("beforeprint", () => {
  printing = true;
  for (const panel of panels) drop(panel);
});
addEventListener("afterprint", () => {
  printing = false;
  arrange();
});
arrange();
document.fonts.ready.then(arrange);

// A change of text size moves every resting place and need not fire resize.
// The cards' heights follow the text; a pixel either way is only rounding.
const observer = new ResizeObserver(() => {
  if (printing) return;
  if (heights().some((height, i) => Math.abs(height - laidOut[i]) > 1)) {
    requestAnimationFrame(arrange);
  }
});
for (const card of cards) observer.observe(card);
