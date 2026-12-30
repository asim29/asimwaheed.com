import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  attributeOf,
  loadPage,
  ORIGIN,
  PAGES,
  urlResolves,
} from "./lib/site.js";

for (const { route, file } of PAGES) {
  describe(route, () => {
    const page = loadPage(file);
    const urls = ["href", "src"].flatMap((name) =>
      page
        .querySelectorAll(`[${name}]`)
        .map((element) => element.getAttributeValue(name))
    );

    it("every local link, stylesheet, script, and image exists", () => {
      const local = urls.filter((url) => url.startsWith("/"));
      assert.deepEqual(
        local.filter((url) => !urlResolves(url)),
        []
      );
    });

    it("og:image is a file on this site", () => {
      const image = attributeOf(page, 'meta[property="og:image"]', "content");
      assert.ok(image?.startsWith(`${ORIGIN}/`), image);
      assert.ok(urlResolves(image.slice(ORIGIN.length)), image);
    });

    it("every external link opens safely (noopener noreferrer)", () => {
      const unsafe = page
        .querySelectorAll("a[href]")
        .filter((link) => link.getAttributeValue("href").startsWith("http"))
        .filter((link) => {
          const rel = (link.getAttributeValue("rel") ?? "").split(" ");
          return !rel.includes("noopener") || !rel.includes("noreferrer");
        })
        .map((link) => link.getAttributeValue("href"));
      assert.deepEqual(unsafe, []);
    });
  });
}

describe("files requested by name rather than linked", () => {
  for (const url of [
    "/_headers",
    "/_redirects",
    "/robots.txt",
    "/sitemap-0.xml",
    "/.well-known/security.txt",
    "/web-app-manifest-192x192.png",
    "/web-app-manifest-512x512.png",
  ]) {
    it(`${url} exists`, () => assert.ok(urlResolves(url)));
  }
});
