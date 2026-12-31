import { footer } from "./components/footer.js";
import { head } from "./components/head.js";
import { masthead } from "./components/masthead.js";

export function layout(page) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
${head(page)}
  </head>

  <body>
    <main class="container">
      <div class="content">
${masthead(page.route)}

<h1 class="sr-only">${page.title}</h1>

${page.body}

${footer()}
      </div>
    </main>
  </body>
</html>
`;
}
