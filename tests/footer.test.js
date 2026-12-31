import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPage, PAGES } from "./lib/site.js";

const CONTACTS = [
  ["contact@asimwaheed.com", "mailto:contact@asimwaheed.com"],
  ["GitHub", "https://www.github.com/asim29"],
  ["Google Scholar", "https://scholar.google.com/citations?user=PgPuHyQAAAAJ"],
  ["LinkedIn", "https://www.linkedin.com/in/asim-waheed97/"],
];

// The footer is the only place every page offers these.
describe("footer", () => {
  for (const { route, file } of PAGES) {
    it(`${route} links to each contact by visible name`, () => {
      const links = loadPage(file).querySelectorAll("footer a");
      assert.deepEqual(
        links.map((link) => [
          link.textContent.trim(),
          link.getAttributeValue("href"),
        ]),
        CONTACTS
      );
    });

    // The icon repeats the name beside it, so announcing it would say it twice.
    it(`${route} draws one hidden icon beside each contact name`, () => {
      for (const link of loadPage(file).querySelectorAll("footer a")) {
        const icons = link.querySelectorAll("svg");
        assert.deepEqual(
          icons.map((icon) => icon.getAttributeValue("aria-hidden")),
          ["true"]
        );
        assert.equal(link.getAttributeValue("aria-label"), null);
      }
    });

    it(`${route} hides every icon from screen readers`, () => {
      for (const icon of loadPage(file).querySelectorAll("svg")) {
        assert.equal(icon.getAttributeValue("aria-hidden"), "true");
      }
    });
  }
});
