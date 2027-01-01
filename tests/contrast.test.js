import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";

import {
  AA_GRAPHIC,
  AA_TEXT,
  composite,
  contrastRatio,
} from "./lib/contrast.js";
import { GRAPHIC_FLOOR, PAIRS, TEXT_FLOOR } from "./lib/contrast-pairs.js";
import { readSiteFile, SITE_DIR, siteFiles } from "./lib/site.js";
import { TEXTURE } from "./lib/texture-extremes.js";
import { resolveColor, usedTokens } from "./lib/tokens.js";

const TOKENS_CSS = readSiteFile("css/tokens.css");
const FOLDER_CSS = readSiteFile("css/publications.css");

/** The token names inside a declaration, in order. */
const tokensIn = (value) =>
  value
    .split("var(")
    .slice(1)
    .map((part) => part.slice(0, part.indexOf(")")));

/** A role token, or a colour that publications.css mixes from two of them. */
function resolve(name, theme) {
  if (name.startsWith("--color-")) {
    const value = resolveColor(TOKENS_CSS, name, theme);
    return value.startsWith("color-mix(") ? mixed(value, theme) : value;
  }
  const opening = `${name}: `;
  const start = FOLDER_CSS.indexOf(opening);
  assert.notEqual(start, -1, `publications.css declares no colour ${name}`);
  return mixed(
    FOLDER_CSS.slice(start + opening.length, FOLDER_CSS.indexOf(";", start)),
    theme
  );
}

/** The colour a `color-mix()` of two colours paints. */
function mixed(value, theme) {
  const [space, first, second] = value.slice(value.indexOf("(") + 1).split(",");
  assert.equal(space.trim(), "in srgb");
  const share = Number.parseFloat(first.slice(first.indexOf(") ") + 2)) / 100;
  return composite(
    resolve(tokensIn(first)[0], theme),
    resolve(tokensIn(second)[0], theme),
    share
  );
}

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
          resolve(foreground, theme),
          resolve(surface, theme)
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

// The underline is the non-colour cue for a link in running text, so softening
// it must not take it under the graphics floor.
describe("link underline", () => {
  it("is what running text draws", () => {
    assert.ok(
      readSiteFile("css/base.css").includes(
        "text-decoration-color: var(--color-link-underline);"
      )
    );
  });

  for (const [theme, { darkest, lightest }] of Object.entries(TEXTURE)) {
    const grounds = [
      darkest,
      lightest,
      resolveColor(TOKENS_CSS, "--color-surface-raised", theme),
    ];
    for (const ground of grounds) {
      it(`${theme}, over ${ground}`, () => {
        const mix = resolveColor(TOKENS_CSS, "--color-link-underline", theme);
        const strength = Number.parseFloat(mix.split(") ")[1]) / 100;
        const link = resolveColor(TOKENS_CSS, "--color-link", theme);
        assert.equal(resolve(tokensIn(mix)[0], theme), link);
        const ratio = contrastRatio(composite(link, ground, strength), ground);
        assert.ok(ratio >= AA_GRAPHIC, `${ratio.toFixed(2)} is under 3`);
      });
    }
  }
});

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
