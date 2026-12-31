import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import { AA_GRAPHIC, AA_TEXT, contrastRatio } from "./lib/contrast.js";
import { GRAPHIC_FLOOR, PAIRS, TEXT_FLOOR } from "./lib/contrast-pairs.js";
import { readSiteFile, SITE_DIR, siteFiles } from "./lib/site.js";
import { TEXTURE } from "./lib/texture-extremes.js";
import { resolveColor, usedTokens } from "./lib/tokens.js";

const TOKENS_CSS = readSiteFile("css/tokens.css");

describe("contrastRatio", () => {
  it("is 21 between black and white, in either order", () => {
    assert.equal(contrastRatio("#000000", "#FFFFFF").toFixed(2), "21.00");
    assert.equal(contrastRatio("#FFFFFF", "#000000").toFixed(2), "21.00");
  });

  it("matches the published ratio for #767676 on white", () => {
    assert.equal(contrastRatio("#767676", "#FFFFFF").toFixed(2), "4.54");
  });
});

for (const theme of ["light", "dark"]) {
  describe(`${theme} theme contrast`, () => {
    for (const { foreground, surface, floor, where } of PAIRS) {
      it(`${foreground} on ${surface} (${where})`, () => {
        const ratio = contrastRatio(
          resolveColor(TOKENS_CSS, foreground, theme),
          resolveColor(TOKENS_CSS, surface, theme)
        );
        assert.ok(ratio >= floor, `${ratio.toFixed(2)} is under ${floor}`);
      });
    }
  });
}

// The paper texture moves the page under its pairs. The margin the floors keep
// above AA is what it may use up.
for (const [theme, { tile, sha256, page, darkest, lightest }] of Object.entries(
  TEXTURE
)) {
  describe(`${theme} theme contrast on the textured page`, () => {
    it("has extremes measured from this tile over this --color-bg", () => {
      const bytes = readFileSync(join(SITE_DIR, tile));
      assert.equal(createHash("sha256").update(bytes).digest("hex"), sha256);
      assert.equal(resolveColor(TOKENS_CSS, "--color-bg", theme), page);
    });

    for (const { foreground, surface, floor, where } of PAIRS) {
      if (surface !== "--color-bg") continue;
      const required = { [TEXT_FLOOR]: AA_TEXT, [GRAPHIC_FLOOR]: AA_GRAPHIC }[
        floor
      ];
      it(`${foreground} (${where})`, () => {
        const color = resolveColor(TOKENS_CSS, foreground, theme);
        const ratio = Math.min(
          contrastRatio(color, darkest),
          contrastRatio(color, lightest)
        );
        assert.ok(
          ratio >= required,
          `${ratio.toFixed(2)} is under ${required}`
        );
      });
    }
  });
}

// text-subtle does not clear the text floor on every ground the site draws on, so
// small text takes text-muted instead.
describe("text-subtle", () => {
  for (const file of siteFiles("css/*.css")) {
    if (file === "css/tokens.css") continue;
    it(`is not used in ${file}`, () => {
      assert.ok(!usedTokens(readSiteFile(file)).has("--color-text-subtle"));
    });
  }
});
