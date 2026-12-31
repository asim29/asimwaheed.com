import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadPage, readSiteFile, siteFiles } from "./lib/site.js";
import { definedTokens, resolveColor, usedTokens } from "./lib/tokens.js";

const FONTS_CSS = readSiteFile("css/fonts.css");

/**
 * A miniature stand-in for tokens.css. The resolver is tested against this
 * rather than the real palette so that regenerating the palette upstream
 * cannot turn a resolver regression into a passing test, or a legitimate
 * colour change into a resolver failure.
 */
const FIXTURE = `
:root {
  /* a comment that must not be parsed as a declaration */
  --color-paper-50: #FAF5ED;
  --color-slate-950: #1E2A40;
  --color-violet-600: #AC00F8;
  --color-violet-800: #6F00A2;

  --color-bg: var(--color-paper-50);
  --color-emphasis-fill: var(--color-violet-800);
}

[data-theme="dark"] {
  --color-bg: var(--color-slate-950);
  --color-emphasis-fill: var(--color-violet-600);
}
`;

describe("resolveColor", () => {
  it("follows a var() chain to a literal hex", () => {
    assert.equal(resolveColor(FIXTURE, "--color-bg", "light"), "#FAF5ED");
  });

  it("returns a primitive that is already a literal unchanged", () => {
    assert.equal(resolveColor(FIXTURE, "--color-paper-50", "light"), "#FAF5ED");
  });

  it("reads the dark override rather than the :root value", () => {
    assert.equal(resolveColor(FIXTURE, "--color-bg", "dark"), "#1E2A40");
  });

  it("resolves a role whose two themes point at different ramp steps", () => {
    // Orchid emphasis: light and dark deliberately differ by more than
    // lightness, so a resolver that ignored the theme block would pass the
    // --color-bg cases above and still be wrong here.
    assert.equal(
      resolveColor(FIXTURE, "--color-emphasis-fill", "light"),
      "#6F00A2"
    );
    assert.equal(
      resolveColor(FIXTURE, "--color-emphasis-fill", "dark"),
      "#AC00F8"
    );
  });

  it("falls back to the :root value for a role the dark block omits", () => {
    assert.equal(
      resolveColor(FIXTURE, "--color-violet-800", "dark"),
      "#6F00A2"
    );
  });

  it("throws naming the token when it is not defined", () => {
    assert.throws(
      () => resolveColor(FIXTURE, "--color-nope", "light"),
      /--color-nope/
    );
  });
});

// CSS fails silently: an undefined custom property renders as nothing instead of
// raising an error, so these are the only place a misspelt token shows up.
describe("every token a stylesheet uses is defined", () => {
  const shared = definedTokens(readSiteFile("css/tokens.css"));

  for (const file of siteFiles("css/*.css")) {
    it(file, () => {
      const css = readSiteFile(file);
      const local = definedTokens(css);
      assert.deepEqual(
        [...usedTokens(css)].filter(
          (token) => !shared.has(token) && !local.has(token)
        ),
        []
      );
    });
  }
});

describe("self-hosted fonts", () => {
  const faces = FONTS_CSS.split("@font-face {")
    .slice(1)
    .map((rest) => rest.slice(0, rest.indexOf("}")));
  const declaredValue = (css, property) => {
    const start = css.indexOf(`${property}:`);
    assert.notEqual(start, -1, `${property} is not declared`);
    return css
      .slice(start + property.length + 1, css.indexOf(";", start))
      .trim();
  };
  const families = new Set(
    faces.map((face) => declaredValue(face, "font-family"))
  );

  // A family name with no matching @font-face falls back without any error.
  for (const token of ["--font-sans", "--font-serif", "--font-mono"]) {
    it(`${token} starts with a declared web font and its fallback`, () => {
      const [webFont, fallback] = declaredValue(FONTS_CSS, token)
        .split(",")
        .map((family) => family.trim());
      assert.ok(families.has(webFont), webFont);
      assert.ok(families.has(fallback), fallback);
    });
  }

  // A character outside every unicode-range is drawn in some other font, with no
  // error.
  it("covers each character of the pronunciation with Source Sans 3", () => {
    const ranges = faces
      .filter(
        (face) => declaredValue(face, "font-family") === '"Source Sans 3"'
      )
      .flatMap((face) => declaredValue(face, "unicode-range").split(","))
      .map((range) => {
        const [first, last = first] = range.trim().slice(2).split("-");
        return [Number.parseInt(first, 16), Number.parseInt(last, 16)];
      });
    const spoken = loadPage("index.html").querySelector('[lang="en-fonipa"]');

    assert.deepEqual(
      [...spoken.textContent.trim()].filter((character) => {
        const code = character.codePointAt(0);
        return !ranges.some(([first, last]) => code >= first && code <= last);
      }),
      []
    );
  });

  it("declares exactly the font files that are shipped", () => {
    const declared = FONTS_CSS.split('url("/')
      .slice(1)
      .map((rest) => rest.slice(0, rest.indexOf('"')));
    assert.deepEqual(declared.toSorted(), siteFiles("fonts/*.woff2"));
  });
});

// A url() that matches no file fails without any error. Root-relative also keeps
// it inside the CSP's img-src 'self'.
describe("paper texture", () => {
  const tokens = readSiteFile("css/tokens.css");

  it("names exactly the tiles that are shipped, from the site root", () => {
    const named = tokens
      .split("url(")
      .slice(1)
      .map((rest) => rest.slice(0, rest.indexOf(")")));
    assert.deepEqual(
      [...new Set(named)].toSorted(),
      siteFiles("textures/*").map((file) => `"/${file}"`)
    );
  });
});

// The role tokens point at the family tokens rather than naming fonts, so they
// pick up the stacks fonts.css overrides, fallback faces included.
describe("font roles", () => {
  const tokens = readSiteFile("css/tokens.css");

  for (const [role, family] of [
    ["--font-heading", "--font-sans"],
    ["--font-display", "--font-serif"],
  ]) {
    it(`${role} follows ${family}`, () => {
      assert.ok(tokens.includes(`${role}: var(${family});`));
      assert.ok(!FONTS_CSS.includes(`${role}:`));
    });
  }
});
