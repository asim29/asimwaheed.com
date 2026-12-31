import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPage, OWNER } from "./lib/site.js";

function assertNewestFirst(years) {
  assert.ok(years.length > 0);
  assert.ok(!years.some(Number.isNaN), `unreadable year in ${years}`);
  assert.deepEqual(
    years,
    years.toSorted((a, b) => b - a)
  );
}

describe("/publications/", () => {
  const page = loadPage("publications/index.html");

  it("bolds the site owner's name in every author list", () => {
    const authorLists = page.querySelectorAll(".publication-meta");
    assert.ok(authorLists.length > 0);
    for (const authors of authorLists) {
      assert.deepEqual(
        authors.querySelectorAll("strong").map((name) => name.textContent),
        [OWNER],
        authors.textContent
      );
    }
  });

  it("lists each group newest first", () => {
    for (const group of page.querySelectorAll(".publication-group")) {
      assertNewestFirst(
        group
          .querySelectorAll(".publication-meta small")
          .map((venue) => Number(venue.textContent.split(" · ")[1]))
      );
    }
  });
});

describe("/work/", () => {
  it("lists the timeline newest first, with present above any year", () => {
    const ends = loadPage("work/index.html")
      .querySelectorAll(".timeline-dates")
      .map((dates) => dates.textContent.split("–")[1].trim());
    assertNewestFirst(
      ends.map((end) => (end === "present" ? Infinity : Number(end)))
    );
  });

  it("gives every timeline entry one date and one role heading without links", () => {
    const entries =
      loadPage("work/index.html").querySelectorAll(".timeline > li");
    assert.ok(entries.length > 0);
    for (const entry of entries) {
      assert.equal(entry.querySelectorAll(".timeline-dates").length, 1);
      assert.equal(entry.querySelectorAll("h2").length, 1, entry.textContent);
      assert.equal(entry.querySelectorAll("h2 a").length, 0, entry.textContent);
    }
  });
});
