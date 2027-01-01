import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { layout } from "./layout.js";
import { PAGES } from "./pages/index.js";
import { sitemap } from "./sitemap.js";

export const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const PUBLIC = fileURLToPath(new URL("../public", import.meta.url));

rmSync(DIST, { recursive: true, force: true });
cpSync(PUBLIC, DIST, { recursive: true });

for (const page of PAGES) {
  const path = join(DIST, page.file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, layout(page));
}

writeFileSync(join(DIST, "sitemap-0.xml"), sitemap(PAGES));
