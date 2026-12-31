import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  attributeOf,
  loadPage,
  PAGES,
  readSiteFile,
  siteFiles,
} from "./lib/site.js";
import { resolveColor } from "./lib/tokens.js";

const TOKENS_CSS = readSiteFile("css/tokens.css");
const BACKGROUND = {
  light: resolveColor(TOKENS_CSS, "--color-bg", "light").toUpperCase(),
  dark: resolveColor(TOKENS_CSS, "--color-bg", "dark").toUpperCase(),
};

/** Retired palette values. None may survive anywhere in the site. */
const RETIRED_HEXES = [
  "#f7f8fa", // mist grey — the old page background
  "#1e293b", // deep slate
  "#d1d5db", // ash
  "#374151", // charcoal
  "#2646a6", // midnight blue fill
  "#1e326f", // midnight blue text
  "#13837f", // teal fill
  "#0f6865", // teal text
  "#f2b441", // amber fill
  "#6c511d", // amber text
  "#c94964", // raspberry fill
  "#96364b", // raspberry text
  "#1a6342", // emerald
  "#ad2c2c", // crimson
];

for (const { route, file } of PAGES) {
  describe(route, () => {
    const page = loadPage(file);

    // A blocking script in <head> applies a stored theme before the first
    // paint; async, defer, or type="module" would paint the default first.
    it("loads the theme script blocking in <head>", () => {
      const theme = page.querySelector('head script[src="/js/theme.js"]');
      assert.ok(theme);
      for (const name of ["async", "defer", "type"]) {
        assert.ok(!theme.hasAttribute(name), name);
      }
    });

    // A module is deferred, so it cannot hold up the first paint. Only the
    // publications page has a script of its own.
    it("loads no other script but its own, deferred", () => {
      assert.deepEqual(
        page
          .querySelectorAll("script")
          .map((script) => [
            script.getAttributeValue("src"),
            script.getAttributeValue("type"),
          ]),
        [
          ["/js/theme.js", null],
          ...(route === "/publications/"
            ? [["/js/publications.js", "module"]]
            : []),
        ]
      );
    });

    it("renders a labelled theme toggle button", () => {
      const label = attributeOf(
        page,
        "button[data-theme-toggle]",
        "aria-label"
      );
      assert.ok(label);
    });
  });
}

// Browser chrome and the manifest cannot read a CSS custom property, so these
// hexes duplicate --color-bg. The page metas share one copy across all pages,
// which shared-markup.test.js enforces.
describe("colours duplicated outside CSS match --color-bg", () => {
  for (const theme of ["light", "dark"]) {
    it(`theme-color meta, ${theme}`, () => {
      const content = attributeOf(
        loadPage("index.html"),
        `meta[name="theme-color"][media="(prefers-color-scheme: ${theme})"]`,
        "content"
      );
      assert.equal(content?.toUpperCase(), BACKGROUND[theme]);
    });
  }

  it("web manifest", () => {
    const manifest = JSON.parse(readSiteFile("site.webmanifest"));
    assert.equal(manifest.background_color.toUpperCase(), BACKGROUND.light);
    assert.equal(manifest.theme_color.toUpperCase(), BACKGROUND.light);
  });
});

describe("retired palette", () => {
  const sources = siteFiles("**/*.{html,css,js}").map((path) => ({
    path,
    text: readSiteFile(path).toLowerCase(),
  }));

  for (const hex of RETIRED_HEXES) {
    it(`${hex} appears nowhere`, () => {
      assert.deepEqual(
        sources.filter(({ text }) => text.includes(hex)).map((s) => s.path),
        []
      );
    });
  }
});
