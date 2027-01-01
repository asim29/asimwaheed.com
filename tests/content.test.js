import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { shape } from "../src/components/icon.js";
import { loadPage, OWNER, readSiteFile } from "./lib/site.js";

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

  it("gives every timeline entry one date and one heading, linking its workplace", () => {
    const entries =
      loadPage("work/index.html").querySelectorAll(".timeline > li");
    assert.ok(entries.length > 0);
    for (const entry of entries) {
      assert.equal(entry.querySelectorAll(".timeline-dates").length, 1);
      assert.equal(entry.querySelectorAll("h2").length, 1, entry.textContent);
      const links = entry.querySelectorAll("h2 a");
      assert.equal(links.length, 1, entry.textContent);
      assert.ok(links[0].classList.contains("timeline-workplace"));
      assert.equal(links[0].getAttributeValue("target"), "_blank");
    }
  });

  it("names one role and one workplace in every timeline heading", () => {
    const entries =
      loadPage("work/index.html").querySelectorAll(".timeline > li");
    assert.ok(entries.length > 0);
    for (const entry of entries) {
      const roles = entry.querySelectorAll("h2 .timeline-title");
      const workplaces = entry.querySelectorAll("h2 .timeline-workplace");
      assert.equal(roles.length, 1, entry.textContent);
      assert.equal(workplaces.length, 1, entry.textContent);
      const [role, workplace] = [roles[0], workplaces[0]].map((part) =>
        part.textContent.trim()
      );
      assert.ok(role && workplace, entry.textContent);
      assert.equal(
        entry.querySelector("h2").textContent.trim(),
        `${role}, ${workplace}`
      );
    }
  });
});

describe("/collaborate/", () => {
  const page = loadPage("collaborate/index.html");

  it("keeps the anchors that other places link to, in order", () => {
    assert.deepEqual(
      page
        .querySelectorAll("main h2")
        .map((heading) => heading.getAttributeValue("id")),
      ["joint-research", "consulting", "mentoring", "reaching-out"]
    );
  });

  it("gives the postcard one link, to the address it shows", () => {
    const links = page.querySelectorAll(".postcard a");
    assert.equal(links.length, 1);
    const address = links[0].getAttributeValue("href").replace("mailto:", "");
    assert.equal(links[0].textContent.replaceAll(/\s/g, ""), address);
  });

  it("gives each section heading one stamp, hidden from screen readers", () => {
    const headings = page.querySelectorAll(".offer h2");
    assert.equal(headings.length, 3);
    for (const heading of headings) {
      const stamps = heading.querySelectorAll("svg");
      assert.deepEqual(
        stamps.map((stamp) => stamp.getAttributeValue("aria-hidden")),
        ["true"],
        heading.textContent
      );
    }
  });

  it("marks the address with the envelope, as the footer does", () => {
    const html = readSiteFile("collaborate/index.html");
    const address = html.slice(html.indexOf('class="postcard-address"'));
    assert.ok(
      address.slice(0, address.indexOf("</a>")).includes(shape("mail"))
    );
  });

  it("hides the drawn stamp from screen readers", () => {
    const stamp = page.querySelector(".postcard svg.postage");
    assert.equal(stamp?.getAttributeValue("aria-hidden"), "true");
  });
});

describe("/404", () => {
  const page = loadPage("404.html");

  it("names itself the same in the tab and on the page", () => {
    assert.equal(
      page.querySelector("title").textContent,
      `${page.querySelector("main h1").textContent} – ${OWNER}`
    );
  });

  it("says it once: its one heading is on show", () => {
    assert.equal(page.querySelectorAll("h2").length, 0);
    assert.ok(!page.querySelector("main h1").classList.contains("sr-only"));
  });
});
