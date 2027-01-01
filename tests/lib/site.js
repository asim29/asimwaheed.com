import { existsSync, globSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { Parser, StaticConfigLoader } from "html-validate";

export { PAGES } from "../../src/pages/index.js";

export const SITE_DIR = fileURLToPath(new URL("../../dist", import.meta.url));

export const ORIGIN = "https://asimwaheed.com";
export const OWNER = "Asim Waheed";

export const VALIDATOR_CONFIG = { extends: ["html-validate:recommended"] };

const parser = new Parser(
  await new StaticConfigLoader(VALIDATOR_CONFIG).getConfigFor("page.html")
);

export function siteFiles(pattern) {
  return globSync(pattern, { cwd: SITE_DIR }).toSorted();
}

export function readSiteFile(path) {
  return readFileSync(join(SITE_DIR, path), "utf-8");
}

export function loadPage(file) {
  return parser.parseHtml(readSiteFile(file));
}

export function attributeOf(root, selector, name) {
  return root.querySelector(selector)?.getAttributeValue(name) ?? null;
}

/** Whether a root-relative URL ("/work", "/cv/foo.pdf") is served by a file. */
export function urlResolves(url) {
  const path = join(SITE_DIR, url.split("#")[0].split("?")[0]);
  return [path, join(path, "index.html"), `${path}.html`].some(
    (candidate) => existsSync(candidate) && statSync(candidate).isFile()
  );
}
