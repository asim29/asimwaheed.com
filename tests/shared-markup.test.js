import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPage, PAGES } from "./lib/site.js";

// fonts.css overrides tokens that tokens.css sets, so the order matters.
const SHARED_STYLESHEETS = [
  "/css/tokens.css",
  "/css/fonts.css",
  "/css/base.css",
  "/css/masthead.css",
  "/css/footer.css",
];

describe("stylesheets", () => {
  for (const { route, file, stylesheets = [] } of PAGES) {
    it(`${route} loads the shared ones in order, then its own`, () => {
      assert.deepEqual(
        loadPage(file)
          .querySelectorAll('link[rel="stylesheet"]')
          .map((link) => link.getAttributeValue("href")),
        [...SHARED_STYLESHEETS, ...stylesheets]
      );
    });
  }
});

describe("navigation", () => {
  const hrefs = ["/", "/work/", "/publications/", "/collaborate/"];

  for (const { route, file } of PAGES) {
    for (const label of ["Primary", "Mobile primary"]) {
      it(`${route} marks only itself active in the ${label} nav`, () => {
        const links = loadPage(file).querySelectorAll(
          `nav[aria-label="${label}"] .nav-link`
        );
        assert.deepEqual(
          links.map((link) => link.getAttributeValue("href")),
          hrefs
        );
        assert.deepEqual(
          links
            .filter((link) => link.classList.contains("active"))
            .map((link) => link.getAttributeValue("href")),
          hrefs.filter((href) => href === route)
        );
        assert.deepEqual(
          links
            .filter((link) => link.getAttributeValue("aria-current") === "page")
            .map((link) => link.getAttributeValue("href")),
          hrefs.filter((href) => href === route)
        );
      });
    }
  }
});

describe("masthead", () => {
  const page = loadPage("index.html");

  // masthead.css sizes each link by a hidden bold copy of this, so that marking
  // the current page does not move the others.
  it("gives each primary link its own name to reserve", () => {
    const links = page.querySelectorAll('nav[aria-label="Primary"] a');
    assert.ok(links.length > 0);
    for (const link of links) {
      assert.equal(link.getAttributeValue("data-label"), link.textContent);
    }
  });

  it("draws the menu's close mark as a hidden icon", () => {
    const mark = page.querySelector(".menu-close");
    assert.equal(mark.textContent.trim(), "");
    assert.deepEqual(
      mark
        .querySelectorAll("svg")
        .map((icon) => icon.getAttributeValue("aria-hidden")),
      ["true"]
    );
  });
});
