import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPage, PAGES, readSiteFile } from "./lib/site.js";

const REFERENCE = "index.html";
const SHARED_REGIONS = [
  {
    name: "head",
    open: "<!-- shared head -->",
    close: "<!-- /shared head -->",
  },
  { name: "masthead", open: '<header class="masthead">', close: "</header>" },
  { name: "footer", open: '<footer class="footer">', close: "</footer>" },
];

function sharedRegion(file, { open, close }) {
  const html = readSiteFile(file);
  const start = html.indexOf(open);
  const end = html.indexOf(close, start);
  assert.ok(start !== -1 && end !== -1, `${file} has no ${open} … ${close}`);
  return html
    .slice(start, end)
    .replaceAll('"nav-link active" aria-current="page"', '"nav-link"');
}

for (const region of SHARED_REGIONS) {
  describe(`shared ${region.name}`, () => {
    for (const { file } of PAGES.filter(({ file }) => file !== REFERENCE)) {
      it(`${file} matches ${REFERENCE}`, () => {
        assert.equal(
          sharedRegion(file, region),
          sharedRegion(REFERENCE, region)
        );
      });
    }
  });
}

describe("navigation", () => {
  const hrefs = ["/", "/work", "/publications", "/collaborate"];

  for (const { route, file } of PAGES) {
    for (const label of ["Primary", "Mobile primary"]) {
      it(`${route} marks only itself active in the ${label} nav`, () => {
        const links = loadPage(file).querySelectorAll(
          `nav[aria-label="${label}"] .nav-link`
        );
        const own = route === "/" ? route : route.replace(/\/$/, "");

        assert.deepEqual(
          links.map((link) => link.getAttributeValue("href")),
          hrefs
        );
        assert.deepEqual(
          links
            .filter((link) => link.classList.contains("active"))
            .map((link) => link.getAttributeValue("href")),
          hrefs.filter((href) => href === own)
        );
        assert.deepEqual(
          links
            .filter((link) => link.getAttributeValue("aria-current") === "page")
            .map((link) => link.getAttributeValue("href")),
          hrefs.filter((href) => href === own)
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
