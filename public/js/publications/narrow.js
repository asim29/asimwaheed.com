// The phone's leaf scroll: one paper is open and every other is a single line.
// The folder keeps its size, and the paper the scroll position points at is the
// open one. Where there is too little room to scroll inside, or only one paper,
// the folder takes its papers' height and a tap opens one.

import { clamp, element, mountPanel, sum } from "./panel.js";

// Scrolling this far moves on one paper.
const STEP = 40;
// Above this speed, in px per ms, the papers passed are not opened.
const FAST = 0.5;
// The scroll has stopped once it is this long, in ms, without an event.
const SETTLE = 110;
// Time constant of the opening, in ms.
const EASE = 60;
// Space between two sheets, as publications.css sets it.
const GAP = 2;
// Room left below a folder that fills the screen.
const MARGIN = 16;

/**
 * How far the list is moved up with each paper open. The open paper travels from
 * the top of the folder to its foot, and short of the ends the list rests with a
 * line's edge at the top. Where the list with a paper open is shorter than the
 * folder, the folded lines share the spare height, as `extras` each. `strips`
 * and `fulls` are each paper's height folded and open, `gap` the space between
 * sheets, `pad` the list's top and bottom padding together, and `height` what
 * the folder shows.
 */
export function foldOffsets({ strips, fulls, gap, pad, height }) {
  const count = strips.length;
  const edges = strips.map((_, i) => sum(strips.slice(0, i)) + gap * i);
  const folded = pad + sum(strips) + gap * (count - 1);

  const extras = fulls.map(
    (full, j) => Math.max(0, height - (folded + full - strips[j])) / (count - 1)
  );
  const offsets = fulls.map((full, j) => {
    const over = Math.max(0, folded + full - strips[j] - height);
    if (!over || !j) return 0;
    if (j === count - 1) return over;
    const want = (j / (count - 1)) * over;
    const least = Math.max(0, edges[j] + full + pad - height);
    const most = Math.min(over, edges[j]);
    const fits = edges.filter((edge) => edge >= least && edge <= most);
    const miss = (edge) => Math.abs(edge - want);
    return fits.length
      ? fits.reduce((best, edge) => (miss(edge) < miss(best) ? edge : best))
      : clamp(want, least, most);
  });
  return { offsets, extras };
}

/** Turns one tab's list into the phone's leaf scroll. */
export function narrowLeaf(panel) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let target = 0;
  let weights = [];
  let strips = [];
  let fulls = [];
  let offsets = [];
  let extras = [];
  let flowing = false;
  let frame = 0;
  let idle = 0;
  let touching = false;
  let last = { y: 0, t: 0 };

  const mounted = mountPanel(panel, "folding", {
    range: () => ({ open: 1, first: target, max: items.length - 1 }),
    windowFor: (i) => i,
    go,
    scrolled,
    tapped,
  });
  const { list, items, folds, port, spacer, stage } = mounted;
  const bar = element("div", "folder-bar", stage);
  bar.setAttribute("aria-hidden", "true");
  const thumb = element("span", "", bar);

  const at = () =>
    clamp(Math.round(port.scrollTop / STEP), 0, items.length - 1);
  const settled = (i) => (i === target ? 1 : 0);

  function place() {
    const travel = (items.length - 1) * STEP;
    const track = bar.clientHeight;
    const size = Math.max(24, track / items.length);
    const part = travel ? clamp(port.scrollTop / travel, 0, 1) : 0;
    thumb.style.height = `${size}px`;
    thumb.style.translate = `0 ${part * (track - size)}px`;
  }

  function render() {
    const top = weights.reduce(
      (best, weight, i) => (weight > weights[best] ? i : best),
      target
    );
    const blend = (values) =>
      sum(weights.map((weight, i) => weight * values[i]));
    const extra = flowing ? blend(extras) : 0;
    items.forEach((item, i) => {
      const weight = weights[i];
      const moving = weight > 0 && weight < 1;
      item.classList.toggle("open", i === top);
      item.classList.toggle("moving", moving);
      // Halfway, one face has faded out and the other is about to fade in.
      item.style.setProperty("--fade", moving ? Math.abs(2 * weight - 1) : 1);
      if (flowing) {
        const line = strips[i] + extra;
        folds[i].style.minHeight = `${line}px`;
        item.style.height = `${line + weight * (fulls[i] - line)}px`;
      }
    });
    if (flowing) {
      list.style.translate = `0 ${-blend(offsets)}px`;
    }
  }

  function animate() {
    let then = performance.now();
    const tick = (now) => {
      const keep = Math.exp(-Math.max(0, now - then) / EASE);
      then = now;
      // Every weight closes on its goal at one rate, so they always sum to 1
      // and no paper between the old and the new one opens.
      weights = weights.map((weight, i) => {
        const next = settled(i) + (weight - settled(i)) * keep;
        return Math.abs(next - settled(i)) < 0.005 ? settled(i) : next;
      });
      render();
      const done = weights.every((weight, i) => weight === settled(i));
      frame = done ? 0 : requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function aim(to, now = false) {
    if (to !== target) mounted.release(to, 1);
    target = to;
    if (now || calm.matches) {
      weights = items.map((_, i) => settled(i));
      render();
    } else if (!frame && weights[target] !== 1) {
      animate();
    }
  }

  function go(to, now = false) {
    aim(to, now);
    if (flowing) port.scrollTop = to * STEP;
  }

  // Nothing on screen moves: this only squares the position, so that the ends
  // are true ends and the next swipe there belongs to the page.
  function settle() {
    if (!flowing) return;
    aim(at());
    if (!touching) port.scrollTop = target * STEP;
  }

  function wait() {
    clearTimeout(idle);
    idle = setTimeout(settle, SETTLE);
  }

  function scrolled() {
    if (!flowing) return;
    const now = { y: port.scrollTop, t: performance.now() };
    const speed = Math.abs(now.y - last.y) / Math.max(8, now.t - last.t);
    last = now;
    place();
    if (speed < FAST) aim(at());
    wait();
  }

  function tapped(i, _card, item) {
    if (flowing) {
      go(i);
      return;
    }
    // The paper that closes may be above the one tapped: keep the tapped line
    // under the finger.
    const before = item.getBoundingClientRect().top;
    aim(i, true);
    scrollBy({
      top: item.getBoundingClientRect().top - before,
      behavior: "instant",
    });
    if (item.getBoundingClientRect().top < 0) item.scrollIntoView();
  }

  function measure(open) {
    for (const item of items) item.classList.toggle("open", open);
    return items.map((item) => item.getBoundingClientRect().height);
  }

  /** Measures the sheets, with `paper` the one left open. */
  function layout(paper) {
    cancelAnimationFrame(frame);
    frame = 0;
    target = paper;
    flowing = false;
    panel.classList.remove("flow");
    for (const node of [list, port, stage, spacer, ...items, ...folds]) {
      node.removeAttribute("style");
    }

    list.classList.add("measuring");
    fulls = measure(true);
    strips = measure(false);
    list.classList.remove("measuring");

    const count = items.length;
    const pad = 2 * Number.parseFloat(getComputedStyle(list).paddingTop);
    const tabs = document.querySelector(".folder-tabs").offsetHeight;
    const room = innerHeight - tabs - MARGIN;
    // The tallest card and a line either side must fit.
    const least = Math.max(...fulls) + 2 * (Math.max(...strips) + GAP) + pad;
    flowing = count > 1 && least <= room;
    port.tabIndex = flowing ? 0 : -1;

    weights = items.map((_, i) => settled(i));
    if (!flowing) {
      render();
      return true;
    }

    const folded = pad + sum(strips) + GAP * (count - 1);
    const totals = fulls.map((full, i) => folded + full - strips[i]);
    const height = Math.floor(Math.min(Math.max(...totals), room));
    ({ offsets, extras } = foldOffsets({
      strips,
      fulls,
      gap: GAP,
      pad,
      height,
    }));

    panel.classList.add("flow");
    port.style.height = stage.style.height = `${height}px`;
    spacer.style.height = `${height + (count - 1) * STEP}px`;
    port.scrollTop = target * STEP;
    render();
    place();
    return true;
  }

  const listen = (type, down) =>
    port.addEventListener(
      type,
      () => {
        touching = down;
        if (!down) wait();
      },
      { passive: true }
    );
  listen("touchstart", true);
  listen("touchend", false);
  listen("touchcancel", false);

  return {
    layout,
    paper: () => target,
    destroy() {
      cancelAnimationFrame(frame);
      clearTimeout(idle);
      mounted.destroy();
    },
  };
}
