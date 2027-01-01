import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  attributeOf,
  loadPage,
  ORIGIN,
  PAGES,
  readSiteFile,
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

    it("links every page with the slash it is served under", () => {
      const slashless = page
        .querySelectorAll("a[href]")
        .map((link) => link.getAttributeValue("href"))
        .filter((url) => url.startsWith("/"))
        .filter((url) => {
          const path = url.split("#")[0].split("?")[0];
          return PAGES.some((other) => other.route === `${path}/`);
        });
      assert.deepEqual(slashless, []);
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

// The old home page's portrait, still held by caches and search results.
it("redirects the old portrait to the one that replaced it", () => {
  const rules = readSiteFile("_redirects").split("\n");
  const target = "/images/AsimPhoto-276.webp";
  assert.ok(rules.includes(`/images/AsimPhoto-220.webp ${target} 301`));
  assert.ok(urlResolves(target));
});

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
