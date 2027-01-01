import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { foldOffsets } from "../public/js/publications/narrow.js";
import { readingIndex } from "../public/js/publications/panel.js";
import { LIP, restLayout } from "../public/js/publications/wide.js";

// A repeatable stream of numbers in [0, 1).
function random(seed) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

/** Folders of every shape the page can meet, each resting at each position. */
function* rests() {
  const next = random(7);
  const between = (low, high) => Math.round(low + next() * (high - low));
  for (let trial = 0; trial < 400; trial += 1) {
    const count = between(4, 24);
    const open = between(2, 3);
    const strips = Array.from({ length: count }, () =>
      next() < 0.25 ? 65 : 44
    );
    const cards = Array.from({ length: count }, () => between(120, 200));
    const windows = cards
      .slice(0, count - open + 1)
      .map((_, at) =>
        cards.slice(at, at + open).reduce((sum, height) => sum + height, 0)
      );
    const height = between(Math.max(...windows) + 70, 1400);
    for (let at = 0; at <= count - open; at += 1) {
      const { offset, heights } = restLayout({
        strips,
        cards,
        open,
        height,
        pad: 12,
        at,
      });
      let top = -offset;
      const boxes = heights.map((size, index) => {
        const box = {
          top,
          bottom: top + size,
          isOpen: index >= at && index < at + open,
          natural:
            index >= at && index < at + open ? cards[index] : strips[index],
        };
        top += size;
        return box;
      });
      yield { boxes, height, at, open, count };
    }
  }
}

describe("a resting folder", () => {
  it("shows every open card whole", () => {
    for (const { boxes, height } of rests()) {
      for (const box of boxes.filter(({ isOpen }) => isOpen)) {
        assert.ok(box.top >= -0.5 && box.bottom <= height + 0.5);
      }
    }
  });

  // A strip's first and last LIP pixels are blank padding.
  it("never cuts through a strip's text at the top or at the foot", () => {
    for (const { boxes, height } of rests()) {
      for (const box of boxes.filter(({ isOpen }) => !isOpen)) {
        const text = { top: box.top + LIP, bottom: box.bottom - LIP };
        const inside = text.top >= -0.5 && text.bottom <= height + 0.5;
        const outside = text.bottom <= 0.5 || text.top >= height - 0.5;
        assert.ok(inside || outside, `${box.top}..${box.bottom} of ${height}`);
      }
    }
  });

  it("never squeezes a sheet below its own height", () => {
    for (const { boxes } of rests()) {
      for (const box of boxes) {
        assert.ok(box.bottom - box.top >= box.natural - 0.5);
      }
    }
  });
});

/** Phone folders of every shape, with a port tall enough to scroll in. */
function* folds() {
  const next = random(11);
  const between = (low, high) => Math.round(low + next() * (high - low));
  const [gap, pad] = [2, 16];
  for (let trial = 0; trial < 400; trial += 1) {
    const count = between(2, 24);
    const strips = Array.from({ length: count }, () => between(44, 66));
    const fulls = Array.from({ length: count }, () => between(180, 420));
    const least = Math.max(...fulls) + 2 * (Math.max(...strips) + gap) + pad;
    const height = between(least, 1100);
    const { offsets, extras } = foldOffsets({
      strips,
      fulls,
      gap,
      pad,
      height,
    });
    const edges = strips.map(
      (_, i) => strips.slice(0, i).reduce((a, b) => a + b, 0) + gap * i
    );
    const totals = fulls.map(
      (full, i) =>
        pad +
        strips.reduce((a, b) => a + b, 0) +
        gap * (count - 1) +
        full -
        strips[i]
    );
    yield { offsets, extras, edges, totals, fulls, height, pad };
  }
}

describe("a resting phone folder", () => {
  it("shows the open card whole", () => {
    for (const { offsets, extras, edges, fulls, height, pad } of folds()) {
      offsets.forEach((offset, i) => {
        // The lines above the card are each taller by its share of the spare.
        const top = pad / 2 + edges[i] + i * extras[i] - offset;
        assert.ok(top >= 0 && top + fulls[i] <= height, `${top} of ${height}`);
      });
    }
  });

  // The list's foot padding is part of its total, so this is no blank folder.
  it("fills the folder, sharing any spare height among the folded lines", () => {
    for (const { offsets, extras, totals, height } of folds()) {
      const lines = offsets.length - 1;
      offsets.forEach((offset, i) => {
        const filled = totals[i] + lines * extras[i];
        assert.ok(filled - offset >= height - 0.001, `${filled - offset}`);
        assert.equal(extras[i] > 0, totals[i] < height);
      });
    }
  });

  it("starts at the head of the list and ends at its foot", () => {
    for (const { offsets, totals, height } of folds()) {
      assert.equal(offsets[0], 0);
      assert.equal(offsets.at(-1), Math.max(0, totals.at(-1) - height));
    }
  });

  it("puts a line's edge at the top wherever one keeps the card whole", () => {
    for (const { offsets, edges, totals, fulls, height, pad } of folds()) {
      for (let i = 1; i < offsets.length - 1; i += 1) {
        const whole = (offset) =>
          offset >= edges[i] + fulls[i] + pad - height &&
          offset <= Math.min(edges[i], totals[i] - height);
        if (edges.some(whole)) {
          assert.ok(edges.includes(offsets[i]), `${offsets[i]}`);
        }
      }
    }
  });
});

describe("the paper being read in the plain stack", () => {
  // Three sheets of 200px with 20px between them, the page scrolled by `by`.
  const scrolled = (by) =>
    [150, 370, 590].map((at) => ({ top: at - by, bottom: at - by + 200 }));

  it("is the first paper before any of it has left the screen", () => {
    assert.equal(readingIndex(scrolled(0)), 0);
    assert.equal(readingIndex(scrolled(5)), 0);
  });

  it("stays a paper until its middle leaves the screen", () => {
    assert.equal(readingIndex(scrolled(449)), 1);
    assert.equal(readingIndex(scrolled(471)), 2);
  });

  it("is the last paper for a reader below them all", () => {
    assert.equal(readingIndex(scrolled(5000)), 2);
  });
});
