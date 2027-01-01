// The wide screen's leaf scroll: a window of two or three open papers moves down
// the list, and the others are folded to strips above and below it, newer and
// older. A rail of years is its scroll bar.

import { clamp, element, mountPanel, sum } from "./panel.js";

/** Height of a sheet's edge that may show at the folder's mouth: blank paper. */
export const LIP = 8;

// Scrolling this far moves the window one paper.
const STEP = 90;

/**
 * Where every sheet sits when the window rests with its first open paper at
 * `at`. `strips` and `cards` are each paper's height folded and open, `height`
 * is what the folder shows, and `pad` the space kept above the first sheet and
 * below an open last one. Returns how far the list is moved up, and each sheet's
 * height, so that no edge of the folder falls across a line of text.
 */
export function restLayout({ strips, cards, open, height, pad, at }) {
  const count = strips.length;
  const isOpen = (index) => index >= at && index < at + open;
  const heights = strips.map((strip, i) => (isOpen(i) ? cards[i] : strip));
  const tops = [0];
  for (const size of heights) tops.push(tops.at(-1) + size);
  const total = tops[count];
  // A folded last sheet slides its edge under the foot.
  const under = isOpen(count - 1) ? -pad : LIP;

  // The list is moved up so that a strip starts just below the folder's top.
  const offsetAt = (first) => (first ? tops[first] - LIP : -pad);
  let first = 0;
  if (total + pad > height + under) {
    const above = tops[at];
    const below = total - tops[at + open];
    const want = (above / (above + below)) * (total + pad - height) - pad;
    const mouth = height - (at + open < count ? LIP : 0);
    const tallest = Math.max(...strips);
    const fits = [...Array(at + 1).keys()].filter(
      (i) =>
        tops[at + open] - offsetAt(i) <= mouth &&
        total - offsetAt(i) >= height - tallest - LIP
    );
    const miss = (i) => Math.abs(offsetAt(i) - want);
    first = fits.reduce((best, i) => (miss(i) < miss(best) ? i : best), at);
  }

  const offset = offsetAt(first);
  let end = at + open;
  while (end < count && tops[end + 1] - offset <= height - LIP) end += 1;
  if (end === count - 1 && total - offset <= height + under) end = count;
  const bottom = end < count ? height - LIP : height + under;
  const spare = Math.max(0, bottom - (tops[end] - offset)) / (end - first);
  return {
    offset,
    heights: heights.map((size, i) =>
      i >= first && i < end ? size + spare : size
    ),
  };
}

/** The years beside the folder, and the marker that is its scroll bar. */
function makeRail(label, cards) {
  const rail = element("nav", "folder-rail");
  rail.setAttribute("aria-label", `${label} by year`);
  const track = element("div", "folder-track", rail);
  track.setAttribute("aria-hidden", "true");
  const marker = element("span", "folder-marker", track);
  const tab = document.querySelector(".folder-tabs input:checked");
  const years = [...new Set(cards.map((card) => card.dataset.year))].map(
    (year) => {
      const first = cards.findIndex((card) => card.dataset.year === year);
      const link = element("a", "", rail);
      link.href = `#${tab.id}`;
      link.textContent = year;
      return { link, first, year };
    }
  );
  return { rail, track, marker, years };
}

function dragRail({ track, marker }, count, onMove) {
  let grip = null;
  const move = (event) => {
    const box = track.getBoundingClientRect();
    onMove(Math.round(((event.clientY - box.top - grip) / box.height) * count));
  };
  track.addEventListener("pointerdown", (event) => {
    const on = marker.getBoundingClientRect();
    const held = event.clientY >= on.top && event.clientY <= on.bottom;
    grip = held ? event.clientY - on.top : on.height / 2;
    track.setPointerCapture(event.pointerId);
    move(event);
    event.preventDefault();
  });
  track.addEventListener(
    "pointermove",
    (event) => grip !== null && move(event)
  );
  track.addEventListener("lostpointercapture", () => {
    grip = null;
  });
}

/** How many papers to hold open, and the height that shows them. */
function fitWindow(panel, strips, cards, pad) {
  const count = cards.length;
  const need = (open) =>
    Math.max(
      ...cards.slice(0, count - open + 1).map((_, at) => {
        const beside = strips[at + open < count ? at + open : at - 1];
        return sum(cards.slice(at, at + open)) + beside + pad + LIP;
      })
    );

  const foot = panel.querySelector(".folder-foot").offsetHeight;
  const tabs = document.querySelector(".folder-tabs").offsetHeight;
  const top =
    panel.querySelector(".folder-file").getBoundingClientRect().top + scrollY;
  // The whole folder in the first view if it can be, else on one screen.
  const room = innerHeight - top - foot - LIP;
  const screen = innerHeight - tabs - foot - 2 * LIP;
  const open =
    [3, 2].find((size) => need(size) <= room) ?? (need(2) <= screen ? 2 : null);
  if (!open) return null;

  const tallest = Math.max(
    ...cards.slice(0, count - open + 1).map((_, at) => {
      const window = cards.slice(at, at + open);
      return sum(strips) - sum(strips.slice(at, at + open)) + sum(window);
    })
  );
  return {
    open,
    height: Math.round(
      Math.min(tallest + pad + LIP, Math.max(room, need(open)))
    ),
  };
}

/**
 * Turns one tab's list into the wide leaf scroll. `layout` returns false when
 * the window is too short to hold two open papers.
 */
export function wideLeaf(panel) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let open = 0;
  let max = 0;
  let target = 0;
  let kept = 0;
  let current = 0;
  let frame = 0;
  let rests = [];
  let strips = [];
  let sheets = [];
  let gap = 0;

  const windowFor = (i) => clamp(clamp(target, i - open + 1, i), 0, max);

  const mounted = mountPanel(panel, "leafing", {
    range: () => ({ open, first: target, max }),
    windowFor,
    go,
    scrolled: () => aim(clamp(Math.round(port.scrollTop / STEP), 0, max)),
    tapped: (i, card) => {
      go(windowFor(i));
      card.focus({ preventScroll: true });
    },
  });
  const { file, list, foot, items, cards, folds, port, spacer, stage } =
    mounted;
  const count = items.length;
  const rail = makeRail(mounted.label, cards);
  file.append(rail.rail);

  function render() {
    const low = Math.floor(current);
    const part = current - low;
    const from = rests[low];
    const to = rests[low + 1] ?? from;
    const mix = (a, b) => a + (b - a) * part;

    items.forEach((item, i) => {
      const o = clamp(
        Math.min(i + 1, current + open) - Math.max(i, current),
        0,
        1
      );
      const older = i + 0.5 >= current + open / 2;
      const away = clamp(older ? i - current - open : current - i - 1, 0, 1);
      const height = mix(from.heights[i], to.heights[i]) - o * gap;
      item.style.setProperty("--open", o);
      item.style.setProperty(
        "--inset",
        `${(1 - o) * (LIP + (LIP / 2) * away)}px`
      );
      item.style.setProperty(
        "--lift",
        `${Math.max(0, (height - (sheets[i] - gap)) / 2) * o}px`
      );
      item.style.height = `${height}px`;
      item.style.marginBlock = `${(o * gap) / 2}px`;
      // Each folded sheet is tucked behind its neighbour nearer the window.
      item.style.zIndex = o > 0.5 ? count + 1 : older ? count - i : i;
      item.classList.toggle("open", o > 0.5);
      item.classList.toggle("moving", o > 0 && o < 1);
      item.classList.toggle("older", older);
    });
    list.style.translate = `0 ${-mix(from.offset, to.offset)}px`;

    rail.marker.style.top = `${(current / count) * 100}%`;
    rail.marker.style.height = `${(open / count) * 100}%`;
    const shown = cards
      .slice(target, target + open)
      .map((card) => card.dataset.year);
    for (const { link, year } of rail.years) {
      if (shown.includes(year)) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }

  function animate() {
    let then = performance.now();
    const tick = (now) => {
      const eased = 1 - Math.exp(-Math.max(0, now - then) / 55);
      current += (target - current) * eased;
      then = now;
      if (Math.abs(target - current) < 0.004) current = target;
      render();
      frame = current === target ? 0 : requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function aim(to, now = false) {
    if (to !== target) mounted.release(to, open);
    target = to;
    const text = `Showing ${target + 1}–${target + open} of ${count}`;
    if (foot.textContent !== text) foot.textContent = text;
    if (now || calm.matches) {
      current = target;
      render();
    } else if (!frame && current !== target) {
      animate();
    }
  }

  function go(to, now = false) {
    if (Math.round(port.scrollTop / STEP) !== to) port.scrollTop = to * STEP;
    aim(to, now);
  }

  /** Measures the sheets and works out every resting position again. */
  function layout(paper) {
    kept = paper;
    gap = 1.5 * LIP;
    items.forEach((item) => {
      item.removeAttribute("style");
    });
    list.classList.add("measuring");
    strips = folds.map((fold) => fold.offsetHeight + 2);
    sheets = cards.map((card) => card.offsetHeight + 2 + gap);
    const fit = fitWindow(panel, strips, sheets, gap / 2);
    if (!fit) return false;
    list.classList.remove("measuring");

    open = fit.open;
    max = count - open;
    target = clamp(clamp(target, paper - open + 1, paper), 0, max);
    current = target;
    rests = Array.from({ length: max + 1 }, (_, at) =>
      restLayout({
        strips,
        cards: sheets,
        open,
        height: fit.height,
        pad: gap / 2,
        at,
      })
    );
    port.style.height = `${fit.height}px`;
    stage.style.height = `${fit.height}px`;
    spacer.style.height = `${fit.height + max * STEP}px`;
    port.scrollTop = target * STEP;

    // Years sit beside their first paper, at least a target's height apart.
    const track = fit.height - 3 * LIP;
    let floor = 0;
    rail.years.forEach((year, k) => {
      const last = track - (rail.years.length - k) * 3 * LIP;
      const top = clamp((year.first / count) * track, floor, last);
      year.link.style.top = `${top}px`;
      floor = top + 3 * LIP;
    });
    aim(target, true);
    return true;
  }

  dragRail(rail, count, (to) => go(clamp(to, 0, max)));
  for (const { link, first } of rail.years) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      go(clamp(first, 0, max));
      mounted.handFocus(first, link.matches(":focus-visible"));
    });
  }

  return {
    layout,
    paper: () => (kept >= target && kept < target + open ? kept : target),
    destroy() {
      cancelAnimationFrame(frame);
      mounted.destroy();
    },
  };
}
