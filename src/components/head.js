import { ORIGIN, OWNER } from "../site.js";

export function head({
  route,
  title,
  description,
  stylesheets = [],
  modules = [],
  preloads = [],
}) {
  const url = `${ORIGIN}${route}`;
  const fullTitle = title === OWNER ? title : `${title} – ${OWNER}`;
  const pageStylesheets = stylesheets
    .map((href) => `\n    <link rel="stylesheet" href="${href}">`)
    .join("");

  const pageModules = [
    ...preloads.map((href) => `<link rel="modulepreload" href="${href}">`),
    ...modules.map((src) => `<script type="module" src="${src}"></script>`),
  ]
    .map((tag) => `\n    ${tag}`)
    .join("");

  return `    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${fullTitle}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${url}">
    <meta property="og:title" content="${fullTitle}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${url}">

    <!-- shared head -->
    <script src="/js/theme.js"></script>
    <link rel="preload" href="/fonts/source-serif-4.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/fonts/source-serif-4-italic.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/css/tokens.css">
    <link rel="stylesheet" href="/css/fonts.css">
    <link rel="stylesheet" href="/css/base.css">
    <link rel="stylesheet" href="/css/masthead.css">
    <link rel="stylesheet" href="/css/footer.css">
    <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <link rel="shortcut icon" href="/favicon.ico">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    <link rel="sitemap" href="/sitemap-index.xml">
    <meta name="theme-color" content="#F9F4E9" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#201D19" media="(prefers-color-scheme: dark)">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${OWNER}">
    <meta property="og:image" content="${ORIGIN}/images/AsimPhoto.jpg">
    <meta name="twitter:card" content="summary">
    <!-- /shared head -->${pageStylesheets}${pageModules}`;
}
