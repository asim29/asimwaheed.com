# asimwaheed.com

Personal website for [Asim Waheed](https://asimwaheed.com). Static HTML and CSS,
built from `src/` and `public/` by a small Node script with no dependencies, and
served by Cloudflare Pages. The site's own JavaScript is the light/dark theme toggle
and, on the publications page, the folder's scroll; Cloudflare also injects its
bot-detection script.

## Development

Requires Node.js >= 24 and [pnpm](https://pnpm.io). The Node major is pinned in
`.nvmrc` (`nvm use` picks it up, and CI reads the same file); the pnpm version is
pinned via the `packageManager` field in `package.json`.

```zsh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run dev        # serve at http://localhost:4321, rebuilding on changes
pnpm run check      # Biome: lint and format check for CSS, JS, and JSON
pnpm run check:fix  # same, applying fixes
pnpm run test       # build, then test the files in dist/
pnpm run ci         # check + test
pnpm run build      # write the site to dist/, the directory Cloudflare deploys
```

Pages are modules in `src/pages/`, shared markup is in `src/components/`, and
publications are listed in `src/data/publications.js`. Files served unchanged are in
`public/`. Styles are in `public/css/`, with design tokens in
`public/css/tokens.css`. [CLAUDE.md](CLAUDE.md) describes how to add a page or a
paper.

## CI & Security

GitHub Actions run the checks and `pnpm audit` on pull requests and on pushes to
`main`, with dependency review on PRs and CodeQL when JavaScript changes. Dependabot
opens grouped weekly update PRs; minor/patch updates auto-merge once CI passes. Actions are pinned to
commit SHAs (enforced by the repository's SHA-pinning setting), and HTTP security
headers ship via `public/_headers`.

## License

Code is MIT-licensed; see [LICENSE](LICENSE). Site content — prose, publications
data, photographs, signature, and CV — is copyright Asim Waheed, all rights
reserved. The fonts are under the SIL Open Font License and the icons are from
Tabler Icons under the MIT License, as recorded in [NOTICE](NOTICE).
