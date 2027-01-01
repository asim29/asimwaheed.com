import { footer } from "./components/footer.js";
import { head } from "./components/head.js";
import { masthead } from "./components/masthead.js";

function hiddenHeading({ title, heading }) {
  return heading ? "" : `<h1 class="sr-only">${title}</h1>\n\n`;
}

export function layout(page) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
${head(page)}
  </head>

  <body>
    <div class="container">
${masthead(page.route)}

<main class="page">
${hiddenHeading(page)}${page.body}
</main>

${footer()}
    </div>
  </body>
</html>
`;
}
