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

// A component takes every colour from a role in tokens.css: a literal misses the
// dark theme, and so does a ramp step.
const NAMED_COLOURS = [
  "aqua",
  "black",
  "blue",
  "fuchsia",
  "gray",
  "green",
  "grey",
  "lime",
  "maroon",
  "navy",
  "olive",
  "orange",
  "purple",
  "red",
  "silver",
  "teal",
  "white",
  "yellow",
];
const COLOUR_FUNCTIONS = "rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color";
// A name inside a longer one, as in `white-space` or `--color-red-500`, is not a
// colour.
const RAW_COLOUR = new RegExp(
  `#[0-9a-f]{3,8}\\b|(?<![\\w-])(?:(?:${COLOUR_FUNCTIONS})\\(|(?:${NAMED_COLOURS.join("|")})(?![\\w-]))`,
  "gi"
);
const RAMP_STEP = /^--color-[a-z]+-\d+$/;

const withoutComments = (css) =>
  css
    .split("/*")
    .map((part, i) => (i ? part.slice(part.indexOf("*/") + 2) : part))
    .join("");

/** Colours written out in declaration values, not in selectors. */
function rawColours(css) {
  return withoutComments(css)
    .split(/[;{}]/)
    .filter((part) => part.includes(":"))
    .flatMap(
      (part) => part.slice(part.indexOf(":") + 1).match(RAW_COLOUR) ?? []
    );
}

const rampSteps = (css) =>
  [...usedTokens(css)].filter((token) => RAMP_STEP.test(token));

/** Colour roles of `tokens` that no stylesheet reaches through var(). */
function unreadRoles(tokens, stylesheets) {
  const values = new Map();
  for (const declaration of withoutComments(tokens).split(/[;{}]/)) {
    const [name, ...value] = declaration.split(":");
    const token = name.trim();
    if (!token.startsWith("--")) continue;
    values.set(token, `${values.get(token) ?? ""} ${value.join(":")}`);
  }
  const reached = new Set();
  const queue = stylesheets.flatMap((css) => [...usedTokens(css)]);
  while (queue.length) {
    const token = queue.pop();
    if (reached.has(token)) continue;
    reached.add(token);
    queue.push(...usedTokens(values.get(token) ?? ""));
  }
  return [...values.keys()].filter(
    (token) =>
      token.startsWith("--color-") &&
      !RAMP_STEP.test(token) &&
      !token.endsWith("-on-light") &&
      !token.endsWith("-on-dark") &&
      !reached.has(token)
  );
}

describe("the colour guard", () => {
  it("finds a hex, a colour function and a colour name", () => {
    assert.deepEqual(
      rawColours(
        "a#add { color: #fff; border: 1px solid rgb(0 0 0); background: color-mix(in srgb, Black 22%, white); }"
      ),
      ["#fff", "rgb(", "Black", "white"]
    );
  });

  it("passes tokens, keywords, comments and property names", () => {
    assert.deepEqual(
      rawColours(
        "/* red: #000 */ a:hover { white-space: nowrap; color: var(--color-red-500); fill: currentColor; background: color-mix(in srgb, var(--color-link) 70%, transparent); }"
      ),
      []
    );
  });

  it("finds a ramp step, not a role", () => {
    assert.deepEqual(
      rampSteps(
        "a { color: var(--color-slate-950) var(--color-on-highlight); }"
      ),
      ["--color-slate-950"]
    );
  });

  it("finds a role that nothing reads, following one role to another", () => {
    const tokens = `:root {
      --color-paper-50: #FFF;
      --color-bar-on-light: var(--color-paper-50);
      --color-bar: var(--color-bar-on-light);
      --color-edge-on-light: var(--color-bar);
      --color-edge: var(--color-edge-on-light);
      --color-spark: var(--color-paper-50);
    }`;
    assert.deepEqual(unreadRoles(tokens, ["a { color: var(--color-edge); }"]), [
      "--color-spark",
    ]);
  });
});

describe("component stylesheets", () => {
  const components = siteFiles("css/*.css").filter(
    (file) => !["css/tokens.css", "css/fonts.css"].includes(file)
  );

  for (const file of components) {
    it(`${file} writes no colour out`, () => {
      assert.deepEqual(rawColours(readSiteFile(file)), []);
    });

    it(`${file} reads no ramp step`, () => {
      assert.deepEqual(rampSteps(readSiteFile(file)), []);
    });
  }

  it("between them read every colour role in tokens.css", () => {
    assert.deepEqual(
      unreadRoles(readSiteFile("css/tokens.css"), components.map(readSiteFile)),
      []
    );
  });
});

// WebKit paints an opaque ::selection colour as a translucent one, which darkens
// it on the dark canvas.
describe("selected text", () => {
  it("stays just short of opaque, so Safari paints the highlight", () => {
    const base = readSiteFile("css/base.css");
    const rule = base.slice(base.indexOf("::selection {"));
    const words = rule.slice(0, rule.indexOf("}")).split(/\s+/).join(" ");
    assert.ok(words.includes("var(--color-highlight) 99.6%, transparent"));
  });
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

// Paper gets the light colours whichever theme is on screen.
describe("dark theme", () => {
  const blocks = readSiteFile("css/tokens.css").split(
    "--color-bg: var(--color-bg-on-dark);"
  );

  it("applies only on screen, chosen or inherited from the system", () => {
    assert.equal(blocks.length, 3);
    for (const before of blocks.slice(0, -1)) {
      const query = before.slice(before.lastIndexOf("@media"));
      assert.ok(query.startsWith("@media screen"), query);
    }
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
