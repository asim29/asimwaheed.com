# CLAUDE.md — asimwaheed.com

Plain HTML and CSS in `public/`, deployed on Cloudflare Pages. There is no framework, template
engine, or generator: the files in `public/` are the site. `pnpm run dev` serves it at
localhost:4321; `pnpm run ci` runs the full gate. Run `pnpm run ci` and resolve everything before
asking to commit.

`pnpm run build` only copies `public/` to `dist/`, the directory Cloudflare Pages deploys.

## Pages

One HTML file per page, at the path it is served from (`public/work/index.html` is `/work/`).
Content is written directly in the HTML, one sentence per line.

**The head, masthead, and footer are repeated in every page.** Edit `public/index.html` first, then
copy the changed region to the other pages. `tests/shared-markup.test.js` compares each copy with
`index.html`, allowing only the active nav link to differ. In `<head>`, the shared part sits between
the `shared head` comments; the title, description, canonical URL, and page stylesheet stay outside
it.

To add a page: create the file, then add it to `PAGES` in `tests/lib/site.js` and to
`public/sitemap-0.xml`. Tests fail until all three agree.

- The timeline in `work/index.html` and each group in `publications/index.html` run newest first.
- Links to other sites take `target="_blank" rel="noopener noreferrer"`.
- "Last updated" in the footer is set by hand and tracks content changes, not deploys.
- `public/images/AsimPhoto-220.webp` is the portrait on the home page; `AsimPhoto.jpg` is the
  full-size original, used for link previews. `assets/` holds files that must not be published.

`public/js/theme.js` is the only script, admitted because CSS cannot persist a theme across page
loads. It must stay a plain blocking script in `<head>`, or the default theme shows before the
stored one. Without JavaScript the site follows `prefers-color-scheme` and the toggle stays hidden.

## Testing

`node --test` runs `tests/*.test.js` against the files in `public/`, with no build step. Pages are
parsed with the DOM parser that ships in `html-validate`, whose selector support is a subset of CSS.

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

**`public/css/tokens.css` is generated — never hand-edit it.** It is copied verbatim from
`BrandGuidelines/css/tokens.css`, itself emitted from OKLCH seeds by `BrandGuidelines/tools/palette`
with contrast verified. To change a color, edit the seed, regenerate with `--apply`, and re-copy
the file with its provenance header. `biome.json` excludes it, so re-copying never lands in diff.

Two token layers: primitive ramps (`50`→`950` on one perceptual lightness scale) and semantic
roles (`--color-text`, `--color-link`, …). **Consume roles, not ramp steps** — only roles carry
dark values, so referencing `--color-violet-800` opts out of the dark theme. The one sanctioned
exception is `::selection`, which pins `--color-slate-950` because amber is identical in both
themes and its ink must not flip.

**Colour means "interactive"; weight means "important".** Links take `--color-link`; `<strong>`
is weight-only. Content mixes bold words and bold links, so colouring `strong` renders
identical markup two different ways and puts unclickable coloured words beside clickable ones.
The web palette therefore omits `--color-emphasis-text`, which is written for documents and slides
where nothing competes for colour.

**Orchid is currently unused here, and that is deliberate — do not add it back ad hoc.** Prose
emphasis, hairline rules, all-headings, and chrome were each built and rejected on review. A
proposal needs to be one sentence applicable to elements that don't exist yet, recur in a fixed
position on every page, and have enough visual mass to read as a hue.

Dark theme: `prefers-color-scheme` by default, overridden by `[data-theme]` on `<html>` from the
script in `public/js/theme.js`. Component CSS needs no light/dark branches. `color-scheme`
lives in `base.css` so native UI follows a pinned theme.

Not every literal is a defect — a one-off with no shared decision behind it beats a token used
once. Breakpoints stay literal: `var()` is invalid in a `@media` prelude.

`public/css/fonts.css` declares the self-hosted fonts and points the font tokens at them. It loads
after `tokens.css` and overrides the same three tokens, so stylesheet order matters. Its
"… Fallback" faces carry measured metrics that stop text reflowing when a font loads; replacing a
font means recomputing them.

Biome does not catch a misspelt keyword value (`display: flexx`) or a `calc()` missing the spaces
around its operator, and browsers drop such declarations silently. Look at the rendered page after
changing CSS.

## Commit Policy

Never run `git commit` without explicit user approval. After `pnpm run ci` passes, stop and ask.
Do not add `Co-Authored-By: Claude` lines to commit messages.

PR titles must follow Conventional Commits — see [CONTRIBUTING.md](CONTRIBUTING.md). PRs are
squash-merged, so the title lands on `main` as the commit subject.
