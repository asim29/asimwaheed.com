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
- `src/pages/` — one module per page: route, output file, title, description, stylesheets, any
  `modules` (scripts for that page alone), and body. `src/pages/index.js` lists them.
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
are shown in the order written; an arXiv number is read from an `arxiv.org/abs/` link.
A click anywhere on a card opens its arXiv link, or its `paper` link when there is none, so a paper
needs one of the two.
`shortVenue` names the venue where there is room for only a few words. `thumbnail` is optional and
names two lossy WebP renderings of the paper's first page in `public/images/papers/`,
`<name>-112.webp` (112×145) and `<name>-224.webp` (224×290); without it the paper gets a blank
sheet. Render the paper's own first page, not a proceedings cover sheet.

- The timeline in `src/pages/work.js` runs newest first. Each entry has one `<h2>` naming the
  role and the organisation. Add one with `timelineItem`, writing its dates as "start – end" with an
  en dash and giving an address for the workplace.
- Links to other sites take `target="_blank" rel="noopener noreferrer"`.
- "Last updated" in the footer is set by hand and tracks content changes, not deploys.
- `public/images/AsimPhoto-276.webp` and `-552.webp` are the 1x and 2x portraits on the home page,
  3:4 crops of `AsimPhoto.jpg`, the full-size original, which link previews use. The photo is only
  cropped and resized, never retouched. `assets/` holds files that must not be published.
- The icons are cut from `assets/AsimSignature.png`, cream on rust. Tabs get the signature's
  initial with thicker strokes (`favicon.*`); home screens get the whole signature
  (`apple-touch-icon.png` and the manifest icons).

There are two scripts. `public/js/theme.js` is on every page, admitted because CSS cannot persist a
theme across page loads. It must stay a plain blocking script in `<head>`, or the default theme shows
before the stored one. Without JavaScript the site follows `prefers-color-scheme` and the toggle
stays hidden.

`public/js/publications.js` is a deferred module on the publications page alone, with its parts in
`public/js/publications/`. The page is served as a folder with two CSS tabs over a plain stack of
every paper, and that is what shows without script and in print. The script turns each tab's stack
into a leaf scroll: the folder scrolls inside, and papers outside the open ones are folded. It only
adds to the served markup, so it can take itself out again, and it switches layouts at the `45rem`
breakpoint of `publications.css`, keeping the paper in view.

- Wide screens (`wide.js`, rules under `.leafing`): two or three papers are open, the rest are
  strips, and a rail of years is the scroll bar. A tab of three papers or fewer, or a window too
  short for two open papers, keeps the plain stack. The resting positions come from `restLayout`.
- Phones (`narrow.js`, rules under `.folding`): one paper is open, without its thumbnail or arXiv
  number, and every other is one line with a thin position bar beside them. A single paper, or a
  window too short to scroll inside (large text), leaves the folder at its papers' height, and a tap
  opens a line. The resting positions come from `foldOffsets`.
- `panel.js` holds what both share: the port, the folded faces and the input.

`tests/leaf-layout.test.js` holds `restLayout` and `foldOffsets` to showing open cards whole and not
cutting lines of text at the folder's edge.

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
component CSS. That covers focus rings (`--focus-ring-*`), rules (`--rule-width`), touch targets
(`--size-target`) and motion (`--duration-fast`). A colour mixed for one component is a custom
property of that component.

**`public/css/tokens.css` is generated — never hand-edit it.** The palette tool,
`brand-guidelines/tools/palette`, emits it from OKLCH seeds with contrast verified. The site's
`tokens.css` and paper textures come from a newer copy of its seeds that is in neither this
repository nor the brand one, so do not regenerate them from the brand repository's version. A
color change is an edit to a seed in that copy, regenerated with `--apply`, keeping the file's
provenance header. The site's copy is ahead of the brand repo's `css/tokens.css`, so copying that
file over it loses values. `biome.json` excludes it, so regenerating never lands in diff.

The site's `tokens.css` holds the colour roles its stylesheets read, the `paper`, `folder`, `rust`
and `amber` ramps whole, and the other steps those roles reach. Adopting a role the file lacks means
regenerating it. Brand colours left out were tuned for earlier canvases and may need to be updated:
check one against the current grounds before adopting it.

The publications folder has its own short ramp, `folder`, because its card brown is deeper and less
yellow than `paper` at that lightness; `--color-surface`, `--color-surface-muted`, `--color-border`,
`--color-folder-tab` and `--color-folder-track` take it on the light canvas. Muted text on those
takes `--color-on-surface-muted`, since `--color-text-muted` is too faint there, and links on the
folder, the year links, are never rust: rust on it is under the text floor.

Two token layers: primitive ramps (on one perceptual lightness scale; `paper` runs `25`→`975`,
`rust` and `amber` `50`→`950`) and semantic roles
(`--color-text`, `--color-link`, …). **Consume roles, not ramp steps** — only roles carry
dark values, so referencing `--color-paper-800` opts out of the dark theme. `::selection` takes
`--color-highlight` and `--color-on-highlight`, which are the same in both themes, and paints the
highlight at 99.6% because Safari turns an opaque selection colour translucent.
`tests/tokens.test.js` fails on a raw colour or a ramp step in a component stylesheet, and on a
colour role that no stylesheet reads.

**Rust is the primary colour.** Nothing on the site is stronger than it, and a new colour is
placed by its relation to rust: a step of hue from it, at or under its chroma.

**An underline marks a link in running text.** Links there take `--color-link` and a softened 1px
underline, set once in `base.css` and held to 3:1 by test. The exception is the workplace in each
Work timeline heading: a link in bold rust, `--color-accent`, that is underlined only on hover.
Those are the only links in headings; roles and paper titles are plain ink. Masthead and footer
links are ink with no underline at rest, because their position identifies them. `<strong>` is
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
lives in `base.css` so native UI follows a pinned theme. The dark values apply on screen only, so
print takes the light ones.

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

`--font-display` (serif) is for the greeting, site name and paper titles;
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
