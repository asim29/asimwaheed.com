# asimwaheed.com

Personal website for [Asim Waheed](https://asimwaheed.com). Plain HTML and CSS in
`public/`, served as is by Cloudflare Pages. The only JavaScript is the light/dark
theme toggle.

## Development

```zsh
pnpm run dev      # serve public/ at http://localhost:4321 (needs python3)
```

The checks require Node.js >= 24 and [pnpm](https://pnpm.io). The Node major is
pinned in `.nvmrc` (`nvm use` picks it up, and CI reads the same file); the pnpm
version is pinned via the `packageManager` field in `package.json`.

```zsh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run check      # Biome: lint and format check for CSS, JS, and JSON
pnpm run check:fix  # same, applying fixes
pnpm run test       # tests against the files in public/
pnpm run ci         # check + test
pnpm run build      # copy public/ to dist/, the directory Cloudflare deploys
```

Each page is one HTML file: `public/index.html`, `public/work/index.html`, and so on.
The head, masthead, and footer are repeated in every page; a test fails if the copies
differ. Styles are in `public/css/`, with design tokens in `public/css/tokens.css`.

## CI & Security

GitHub Actions run the checks and `pnpm audit` on every push and PR, with dependency
review on PRs and CodeQL when JavaScript changes. Dependabot opens grouped weekly
update PRs; minor/patch updates auto-merge once CI passes. Actions are pinned to
commit SHAs (enforced by the repository's SHA-pinning setting), and HTTP security
headers ship via `public/_headers`.

## License

Code is MIT-licensed; see [LICENSE](LICENSE). Site content — prose, publications
data, photographs, signature, and CV — is copyright Asim Waheed, all rights
reserved, and the fonts are under the SIL Open Font License, as recorded in
[NOTICE](NOTICE).
