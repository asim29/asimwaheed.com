import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { publication } from "../src/components/publication.js";
import { peerReviewed, preprints } from "../src/data/publications.js";
import { loadPage, SITE_DIR, siteFiles } from "./lib/site.js";
import { webpSize } from "./lib/webp.js";

const GROUPS = [
  { id: "peer-reviewed", heading: "Peer-reviewed", papers: peerReviewed },
  { id: "preprints", heading: "Preprints", papers: preprints },
];
const page = loadPage("publications/index.html");
const panel = (id) => page.querySelector(`.publication-group.${id}`);
const newestFirst = (papers) => papers.toSorted((a, b) => b.year - a.year);

// The served HTML is the whole list: the script only rearranges it, so a paper
// missing here is missing for everyone without script and on phones.
describe("publications without script", () => {
  for (const { id, heading, papers } of GROUPS) {
    it(`serves every ${heading} paper with its links, newest first`, () => {
      const cards = panel(id).querySelectorAll("article");
      assert.deepEqual(
        cards.map((card) => ({
          title: card.querySelector("h3").textContent,
          links: card
            .querySelectorAll("a")
            .map((link) => link.getAttributeValue("href")),
        })),
        newestFirst(papers).map((paper) => ({
          title: paper.title,
          links: Object.values(paper.links),
        }))
      );
    });

    it(`counts the ${heading} papers in the folder's foot`, () => {
      const count = `${papers.length} ${papers.length === 1 ? "paper" : "papers"}`;
      assert.equal(
        panel(id).querySelector(".folder-foot").textContent.trim(),
        count
      );
    });
  }

  // The covering link is stretched over the whole card, so a click anywhere on
  // the card opens it.
  for (const { id, heading, papers } of GROUPS) {
    it(`covers each ${heading} card with one link: arXiv, or else the paper`, () => {
      const covers = panel(id)
        .querySelectorAll("article")
        .map((card) =>
          card
            .querySelectorAll("a.publication-cover")
            .map((link) => link.getAttributeValue("href"))
        );
      assert.deepEqual(
        covers,
        newestFirst(papers).map((paper) => [
          paper.links.arxiv ?? paper.links.paper,
        ])
      );
    });
  }

  it("links no heading: the covering link is one of the card's small ones", () => {
    assert.equal(page.querySelectorAll("h3 a").length, 0);
    assert.equal(
      page.querySelectorAll(".publication-links a.publication-cover").length,
      page.querySelectorAll("a.publication-cover").length
    );
  });

  it("shows no title above the folder: its one h1 is for screen readers", () => {
    const headings = page.querySelectorAll("main h1");
    assert.deepEqual(
      headings.map((h1) => [h1.textContent, h1.getAttributeValue("class")]),
      [["Publications", "sr-only"]]
    );
  });

  it("offers one labelled tab per group, the first one chosen", () => {
    const tabs = page.querySelectorAll('.folder input[type="radio"]');
    assert.deepEqual(
      tabs.map((tab) => [
        page
          .querySelector(`label[for="${tab.getAttributeValue("id")}"]`)
          .textContent.trim(),
        tab.hasAttribute("checked"),
      ]),
      GROUPS.map(({ heading }, index) => [heading, index === 0])
    );
  });
});

// A module's imports are asked for only once it has arrived; naming them in the
// head saves a slow connection those round trips.
describe("the folder's script", () => {
  it("preloads every module it imports", () => {
    const preloads = page
      .querySelectorAll('link[rel="modulepreload"]')
      .map((link) => link.getAttributeValue("href"));

    assert.deepEqual(
      preloads.toSorted(),
      siteFiles("js/publications/*.js").map((file) => `/${file}`)
    );
  });
});

describe("what a paper needs in publications.js", () => {
  for (const paper of [...peerReviewed, ...preprints]) {
    it(`${paper.title} has each field`, () => {
      for (const field of ["title", "venue", "shortVenue"]) {
        assert.equal(typeof paper[field], "string", field);
        assert.ok(paper[field], field);
      }
      assert.ok(Number.isInteger(paper.year));
      assert.ok(paper.authors.length > 0);
      assert.ok(Object.keys(paper.links).length > 0);
    });
  }
});

describe("arXiv number", () => {
  const paper = {
    title: "A Paper",
    authors: ["Asim Waheed"],
    venue: "Venue",
    shortVenue: "V",
    year: 2025,
  };

  it("is read from the arXiv link", () => {
    const html = publication({
      ...paper,
      links: { arxiv: "https://arxiv.org/abs/2304.08566" },
    });
    assert.ok(html.includes("arXiv:2304.08566"));
  });

  it("is left out of a paper with no arXiv link", () => {
    const html = publication({ ...paper, links: { paper: "https://x.org/a" } });
    assert.ok(!html.includes("arXiv:"));
  });
});

describe("first-page thumbnails", () => {
  const images = page.querySelectorAll(".publication-thumbnail img");

  it("draws one for each paper that names one", () => {
    assert.equal(
      images.length,
      [...peerReviewed, ...preprints].filter((paper) => paper.thumbnail).length
    );
  });

  // By card, not by image: a thumbnail is optional.
  it("loads only those in the first view eagerly", () => {
    GROUPS.forEach(({ id }, group) => {
      panel(id)
        .querySelectorAll("article")
        .forEach((card, index) => {
          const image = card.querySelector("img");
          if (!image) return;
          const first = group === 0 && index < 3;
          assert.equal(
            image.getAttributeValue("loading"),
            first ? null : "lazy",
            card.querySelector("h3").textContent
          );
        });
    });
  });

  it("has a 1x and a 2x file of the declared shape", () => {
    for (const image of images) {
      const [width, height] = ["width", "height"].map((name) =>
        Number(image.getAttributeValue(name))
      );
      const sources = image
        .getAttributeValue("srcset")
        .split(",")
        .map((candidate) => candidate.trim().split(" ")[0]);
      sources.forEach((url, index) => {
        assert.deepEqual(webpSize(readFileSync(join(SITE_DIR, url))), {
          width: width * (index + 1),
          height: height * (index + 1),
        });
      });
      assert.equal(sources.length, 2);
      assert.equal(image.getAttributeValue("src"), sources[0]);
    }
  });
});
