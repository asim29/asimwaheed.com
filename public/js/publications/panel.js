// What both leaf scrolls share: the scrolling port around a tab's list, the
// folded face of each paper, and the input that moves between papers. It only
// adds to the served markup, so it can take itself out again.

export const sum = (values) =>
  values.reduce((total, value) => total + value, 0);
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** The first paper of the plain stack whose middle is still on screen or below. */
export function readingIndex(boxes) {
  const next = boxes.findIndex(({ top, bottom }) => top + bottom > 0);
  return next < 0 ? boxes.length - 1 : next;
}

export function element(tag, className, parent) {
  const node = document.createElement(tag);
  node.className = className;
  parent?.append(node);
  return node;
}

/** The folded face of a paper. Screen readers read the card itself instead. */
function makeStrip(card, onReveal) {
  const strip = element("div", "folder-strip");
  strip.setAttribute("aria-hidden", "true");
  element("span", "strip-year", strip).textContent = card.dataset.year;
  element("span", "strip-title", strip).textContent =
    card.querySelector("h3").textContent;
  element("span", "strip-venue", strip).textContent = card.dataset.shortVenue;

  // Lets find-in-page reach the authors of a folded paper.
  const found = element("span", "strip-found", strip);
  found.textContent = card.querySelector(".publication-meta").textContent;
  const hide = () => found.setAttribute("hidden", "until-found");
  hide();
  found.addEventListener("beforematch", () => {
    onReveal();
    setTimeout(hide, 500);
  });
  return strip;
}

// Arrow and page keys on the focused folder, in papers.
function keyStep(key, open, max) {
  const steps = {
    ArrowDown: 1,
    ArrowUp: -1,
    PageDown: open,
    PageUp: -open,
    Home: -max,
    End: max,
  };
  return steps[key] ?? 0;
}

/**
 * Puts one tab's list in a scrolling port. `hooks` is the layout's side of it:
 * `range()` gives the window's size, first paper and last first paper;
 * `windowFor(i)` the first paper that shows paper i; `go(to, now)` moves there;
 * `scrolled()` follows the port; `tapped(i, card, item)` answers a strip.
 */
export function mountPanel(panel, className, hooks) {
  const file = panel.querySelector(".folder-file");
  const list = file.querySelector(".publication-list");
  const foot = panel.querySelector(".folder-foot");
  const label = panel.querySelector("h2").textContent;
  const items = [...list.children];
  const cards = items.map((item) => item.querySelector("article"));
  const served = foot.textContent;
  let handing = false;
  const listeners = new AbortController();
  const { signal } = listeners;

  const port = element("div", "folder-port");
  const spacer = element("div", "folder-spacer", port);
  const stage = element("div", "folder-stage", spacer);
  port.tabIndex = 0;
  port.setAttribute("role", "region");
  port.setAttribute("aria-label", `${label} papers, scrollable`);

  const folds = items.map((item, i) => {
    const card = cards[i];
    card.tabIndex = -1;
    const reveal = () => hooks.go(hooks.windowFor(i), true);
    const fold = makeStrip(card, reveal);
    item.prepend(fold);
    fold.addEventListener("click", () => hooks.tapped(i, card, item));
    // Focus moves the window at once, so it is never inside a folded paper.
    item.addEventListener(
      "focusin",
      (event) => {
        if (handing) return;
        const to = hooks.windowFor(i);
        hooks.go(to, true);
        requestAnimationFrame(() => {
          hooks.go(to, true);
          event.target.scrollIntoView({ block: "nearest" });
        });
      },
      { signal }
    );
    return fold;
  });

  stage.append(list);
  file.append(port);
  panel.classList.add(className);
  // A screen reader reads every paper, whichever ones the window shows.
  foot.setAttribute("aria-hidden", "true");

  port.addEventListener(
    "scroll",
    () => {
      if (panel.getClientRects().length) hooks.scrolled();
    },
    { passive: true }
  );
  port.addEventListener("keydown", (event) => {
    const { open, first, max } = hooks.range();
    const to = clamp(first + keyStep(event.key, open, max), 0, max);
    // At either end the key is left to scroll the page.
    if (event.target !== port || to === first) return;
    event.preventDefault();
    hooks.go(to);
  });

  /** Takes focus out of any paper about to be folded. */
  function release(first, open) {
    const held = items.indexOf(document.activeElement?.closest("li"));
    if (held >= 0 && (held < first || held >= first + open)) {
      const focusVisible = document.activeElement.matches(":focus-visible");
      port.focus({ preventScroll: true, focusVisible });
    }
  }

  /** Focuses a paper the window is already moving to, leaving the move alone. */
  function handFocus(i, focusVisible) {
    handing = true;
    cards[i].focus({ preventScroll: true, focusVisible });
    handing = false;
  }

  function destroy() {
    listeners.abort();
    for (const fold of folds) fold.remove();
    for (const item of items) {
      item.removeAttribute("style");
      item.classList.remove("open", "older", "moving");
    }
    for (const card of cards) card.removeAttribute("tabindex");
    list.removeAttribute("style");
    list.classList.remove("measuring");
    file.replaceChildren(list);
    foot.textContent = served;
    foot.removeAttribute("aria-hidden");
    panel.classList.remove(className, "flow");
  }

  return {
    file,
    list,
    foot,
    label,
    items,
    cards,
    folds,
    port,
    spacer,
    stage,
    release,
    handFocus,
    destroy,
  };
}
