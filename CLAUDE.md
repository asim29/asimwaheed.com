# CLAUDE.md — asimwaheed.com

Static HTML and CSS, deployed on Cloudflare Pages. There is no framework and no dependency in the
build: `src/build.js` renders JavaScript template literals into `dist/`, the directory Cloudflare
Pages deploys, and copies `public/` beside them. `pnpm run dev` builds, serves `dist/` at
localhost:4321, and rebuilds when `src/` or `public/` changes (reload the browser to see it);
`pnpm run ci` runs the full gate. Run `pnpm run ci` and resolve everything before asking to commit.

## Structure

- `src/layout.js` — the document shell: masthead, `<main>`, footer. It adds a visually hidden
  `<h1>` from the page's `title`, unless the page sets `heading` and writes that `<h1>` in its own
  body.
- `src/components/` — one component per file: a function that returns HTML.
- `src/pages/` — one module per page: route, output file, title, description, stylesheets, and body.
  `src/pages/index.js` lists them.
- `src/data/publications.js` — one object per paper.
- `src/site.js` — origin, owner name, email address, and the footer's "Last updated".
- `public/` — files served as they are: CSS, fonts, images, scripts, CV, icons, `_headers`.

Prose stays in the page modules as HTML, one sentence per line; do not turn it into data. Make a
component only where markup repeats or a piece has a clear name and job. Components do not escape
their arguments, except `publication`, which takes plain text and URLs.

## Pages

To add a page: create its module in `src/pages/` and add it to `PAGES` in `src/pages/index.js`.
The build writes its file and its sitemap entry. To show it in the navigation, add it to
`src/components/nav-links.js` and to the list in the navigation test in
`tests/shared-markup.test.js`.

To add a paper: add an object to `peerReviewed` or `preprints` in `src/data/publications.js`, and
update `LAST_UPDATED` in `src/site.js`. Each group is shown newest year first; papers of one year
keep their order in the file. A trailing `*` on an author's name marks equal contribution. `links`
are shown in the order written.

- The timeline in `src/pages/work.js` runs newest first. Each entry has one `<h2>` naming the
  role and the organisation.
- Links to other sites take `target="_blank" rel="noopener noreferrer"`.
- "Last updated" in the footer is set by hand and tracks content changes, not deploys.
- `public/images/AsimPhoto-276.webp` and `-552.webp` are the 1x and 2x portraits on the home page,
  3:4 crops of `AsimPhoto.jpg`, the full-size original, which link previews use. The photo is only
  cropped and resized, never retouched. `assets/` holds files that must not be published.

`public/js/theme.js` is the only script, admitted because CSS cannot persist a theme across page
loads. It must stay a plain blocking script in `<head>`, or the default theme shows before the
stored one. Without JavaScript the site follows `prefers-color-scheme` and the toggle stays hidden.

## Testing

`pnpm run test` builds the site, then `node --test` runs `tests/*.test.js` against the files in
`dist/`. Running `node --test` alone checks the last build. Pages are parsed with the DOM parser
that ships in `html-validate`, whose selector support is a subset of CSS.

`tokens.test.js` and `theme.test.js` guard drift that would otherwise ship silently, because CSS
fails quietly — an undefined custom property renders as nothing instead of erroring. They check
that hexes duplicated outside CSS still match `tokens.css` and that no stylesheet references an
undefined token. `csp.test.js` guards the CSP sources Cloudflare's injected scripts need, since
those scripts never appear in this repository.

## Dependencies

Two dev dependencies, and nothing from npm reaches visitors:

- `@biomejs/biome` lints and formats CSS, JS, and JSON. It does not format HTML.
- `html-validate` validates the pages and parses them for the tests.

Every added package brings its own advisories and update PRs, so prefer a few lines of Node or a
test over a new one.

- Install with `--ignore-scripts` (`pnpm add -D --ignore-scripts`), then `pnpm audit`.
- Node's major version is pinned in `.nvmrc`, read by CI and `nvm use`. Keep it consistent with
  the `engines.node` floor.
- Dependabot opens weekly grouped PRs and auto-merges minor/patch once CI passes. Its `npm`
  ecosystem reads `pnpm-lock.yaml`.

## Security

- Actions are pinned to full commit SHAs with a `# vX.Y.Z` comment; the repo setting rejects
  unpinned refs. Bump both the SHA and the comment.
- Workflows declare least-privilege `permissions:`. CI fails on `pnpm audit --audit-level high`.
- Headers are in `public/_headers`. `script-src` allows `'unsafe-inline'` because Cloudflare's bot
  detection injects an inline script whose bytes differ on every response, so no hash can cover it.
  **Do not add a hash or nonce: browsers then ignore `'unsafe-inline'` and block every inline script
  that does not match it.**
  Web Analytics is the one allowed third-party origin.

### Merge gate

The `main-required-checks` ruleset requires exactly one check, `ci` — the job id in
`.github/workflows/ci.yml`. GitHub matches required checks by string, so renaming that job
silently disables the gate: it waits on a check that never reports. For the same reason only a
check that runs on _every_ PR may be required, which is why path-filtered CodeQL stays advisory.

## CSS

Consume tokens for every color, spacing, and typography value; no raw hex or magic numbers in
component CSS.

**`public/css/tokens.css` is generated — never hand-edit it.** The palette tool,
`BrandGuidelines/tools/palette`, emits it from OKLCH seeds with contrast verified. To change a
color, edit the seed and regenerate with `--apply`, keeping the file's provenance header. The
site's copy is ahead of the brand repo's `css/tokens.css`, so copying that file over it loses
values. `biome.json` excludes it, so regenerating never lands in diff.

Two token layers: primitive ramps (`50`→`950` on one perceptual lightness scale) and semantic
roles (`--color-text`, `--color-link`, …). **Consume roles, not ramp steps** — only roles carry
dark values, so referencing `--color-violet-800` opts out of the dark theme. The one sanctioned
exception is `::selection`, which pins `--color-slate-950` because amber is identical in both
themes and its ink must not flip.

**Colour means "interactive"; weight means "important".** Links in running text take `--color-link`
and a softened 1px underline, set once in `base.css` and held to 3:1 by test. In `<main>`, rust plus
underline always marks a link, and headings carry no links: timeline role headings and paper titles
are plain ink. Masthead and footer links are ink with no underline at rest, because their position
identifies them. `<strong>` is
weight-only. Content mixes bold words and bold links, so colouring `strong` renders identical markup
two different ways and puts unclickable coloured words beside clickable ones. The web palette
therefore omits `--color-emphasis-text`, which is written for documents and slides where nothing
competes for colour.

**Orchid is currently unused here, and that is deliberate — do not add it back ad hoc.** Prose
emphasis, hairline rules, all-headings, and chrome were each built and rejected on review. A
proposal needs to be one sentence applicable to elements that don't exist yet, recur in a fixed
position on every page, and have enough visual mass to read as a hue.

Icons are inline SVG from `src/components/icon.js`, painted with `currentColor`. Take Tabler's
outline icons first, Phosphor second and Lucide last; brand logos come from Tabler or Phosphor,
because current Lucide has none.

Dark theme: `prefers-color-scheme` by default, overridden by `[data-theme]` on `<html>` from the
script in `public/js/theme.js`. Component CSS needs no light/dark branches. `color-scheme`
lives in `base.css` so native UI follows a pinned theme.

`--texture-paper` is the page's paper grain, one background layer to write before the colour:
`background: var(--texture-paper) var(--color-bg)`. Only the page takes it; cards and the folder
stay smooth. Its tiles are in `public/textures/`, baked against `--color-bg`, so changing that
colour or a tile means new tiles or new measurements in `tests/lib/texture-extremes.js`.

`.paper` in `base.css` is the one raised surface for cards: thin edge, soft shadow, no texture. A
component adds its own padding. On the Work page `.ruled` rules it like a notebook, one rule between
line boxes, so nothing inside may add height in anything but whole `lh`.

On the Collaborate page each section heading carries a small stamp with a Tabler icon, drawn by
`src/components/section-stamp.js` and sized in `em` to stay within the heading's letters. The
closing note is a `.paper` postcard with one link, the address, and `src/components/postage.js`
draws its stamp and postmark. Both stamps are decorative, in the accent colour, and share
`src/components/perforation.js`. The card sits beside the first section, and the other sections run
below; in the source it follows all three, so it is read last and stacks last on narrow screens.

`--font-display` (serif) is for the greeting, site name, page titles and paper titles;
`--font-heading` (sans) is for headings that organise a page. Body text is serif.

Not every literal is a defect — a one-off with no shared decision behind it beats a token used
once. Breakpoints stay literal: `var()` is invalid in a `@media` prelude.

`public/css/fonts.css` declares the self-hosted fonts and points the font tokens at them. It loads
after `tokens.css` and overrides the same three tokens, so stylesheet order matters. Its
"… Fallback" faces carry measured metrics that stop text reflowing when a font loads; replacing a
font means recomputing them. `source-sans-3-ipa.woff2` holds only the pronunciation's IPA
characters; a new character there needs adding to the subset and its `unicode-range`.

Biome does not catch a misspelt keyword value (`display: flexx`) or a `calc()` missing the spaces
around its operator, and browsers drop such declarations silently. Look at the rendered page after
changing CSS.

## Commit Policy

Never run `git commit` without explicit user approval. After `pnpm run ci` passes, stop and ask.
Do not add `Co-Authored-By: Claude` lines to commit messages.

PR titles must follow Conventional Commits — see [CONTRIBUTING.md](CONTRIBUTING.md). PRs are
squash-merged, so the title lands on `main` as the commit subject.
