import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { loadPage, SITE_DIR } from "./lib/site.js";
import { webpSize } from "./lib/webp.js";

// A wrong width, height or descriptor shows only as a blurry photo or as text
// jumping when it loads.
describe("home portrait", () => {
  const image = loadPage("index.html").querySelector("main img");
  const [width, height] = ["width", "height"].map((name) =>
    Number(image.getAttributeValue(name))
  );
  const candidates = image
    .getAttributeValue("srcset")
    .split(",")
    .map((candidate) => {
      const [url, descriptor] = candidate.trim().split(" ");
      return { url, width: Number(descriptor.slice(0, -1)) };
    });

  it("offers a 1x and a 2x file, the 1x one as src", () => {
    assert.deepEqual(
      candidates.map((candidate) => candidate.width),
      [width, 2 * width]
    );
    assert.equal(image.getAttributeValue("src"), candidates[0].url);
  });

  for (const candidate of candidates) {
    it(`${candidate.url} has the declared width and the reserved shape`, () => {
      const size = webpSize(readFileSync(join(SITE_DIR, candidate.url)));
      assert.deepEqual(size, {
        width: candidate.width,
        height: (candidate.width * height) / width,
      });
    });
  }
});
