import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { HtmlValidate } from "html-validate";

import {
  attributeOf,
  loadPage,
  ORIGIN,
  OWNER,
  PAGES,
  readSiteFile,
  siteFiles,
  VALIDATOR_CONFIG,
} from "./lib/site.js";

const htmlValidate = new HtmlValidate(VALIDATOR_CONFIG);

it("PAGES lists every HTML file in the site", () => {
  assert.deepEqual(
    siteFiles("**/*.html"),
    PAGES.map(({ file }) => file).toSorted()
  );
});

it("the sitemap lists every page except the 404", () => {
  const locations = readSiteFile("sitemap-0.xml")
    .split("<loc>")
    .slice(1)
    .map((rest) => rest.slice(0, rest.indexOf("</loc>")));

  assert.deepEqual(
    locations.toSorted(),
    PAGES.filter(({ file }) => file !== "404.html")
      .map(({ route }) => `${ORIGIN}${route}`)
      .toSorted()
  );
});

for (const { route, file, title, heading } of PAGES) {
  describe(route, () => {
    const page = loadPage(file);

    it("is valid HTML", async () => {
      const report = await htmlValidate.validateString(readSiteFile(file));
      const messages = report.results.flatMap((result) =>
        result.messages.map(
          ({ ruleId, line, message }) => `${ruleId} (line ${line}): ${message}`
        )
      );
      assert.deepEqual(messages, []);
    });

    it("names the page and its owner in <title> and og:title, under one h1", () => {
      const full = route === "/" ? OWNER : `${title} – ${OWNER}`;
      assert.equal(page.querySelector("title")?.textContent, full);
      assert.equal(
        attributeOf(page, 'meta[property="og:title"]', "content"),
        full
      );
      assert.deepEqual(
        page.querySelectorAll("h1").map((h1) => h1.textContent.trim()),
        [heading ?? title]
      );
    });

    it("keeps the h1 in <main>, with the masthead and footer outside it", () => {
      assert.equal(page.querySelectorAll("main").length, 1);
      assert.ok(page.querySelector("main h1"));
      assert.equal(page.querySelector("main header"), null);
      assert.equal(page.querySelector("main footer"), null);
    });

    it("declares lang, charset, and viewport", () => {
      assert.equal(attributeOf(page, "html", "lang"), "en");
      assert.ok(page.querySelector("meta[charset]"));
      assert.ok(page.querySelector('meta[name="viewport"]'));
    });

    it("has a meta description, repeated in og:description", () => {
      const description = attributeOf(
        page,
        'meta[name="description"]',
        "content"
      );
      assert.ok(description);
      assert.equal(
        attributeOf(page, 'meta[property="og:description"]', "content"),
        description
      );
    });

    it("has its own address as canonical URL and og:url", () => {
      const canonical = attributeOf(page, 'link[rel="canonical"]', "href");
      assert.equal(canonical, `${ORIGIN}${route}`);
      assert.equal(
        attributeOf(page, 'meta[property="og:url"]', "content"),
        canonical
      );
    });

    // Without its stylesheet, a drawing with no size of its own fills the screen.
    it("gives every inline drawing a width and a height", () => {
      for (const drawing of page.querySelectorAll("svg")) {
        for (const name of ["width", "height"]) {
          assert.ok(
            Number(drawing.getAttributeValue(name)) > 0,
            `<svg class="${drawing.getAttributeValue("class")}"> lacks ${name}`
          );
        }
      }
    });

    // An empty alt is for decoration, which is also hidden from screen readers.
    it("gives every image alt text, or hides it as decoration", () => {
      const decorative = page.querySelectorAll('[aria-hidden="true"] img');
      for (const image of page.querySelectorAll("img")) {
        const alt = image.getAttributeValue("alt");
        if (decorative.some((hidden) => hidden === image)) {
          assert.equal(alt, "");
        } else {
          assert.ok(alt);
        }
      }
    });
  });
}
