import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, sep } from "node:path";

import { DIST } from "./build.js";

const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

function send(response, status, path) {
  response.writeHead(status, {
    "Content-Type": TYPES[extname(path)] ?? "application/octet-stream",
    "Cache-Control": "no-store",
  });
  response.end(readFileSync(path));
}

createServer((request, response) => {
  const { pathname } = new URL(request.url, "http://localhost");
  let path = join(DIST, decodeURIComponent(pathname));

  if (path.startsWith(`${DIST}${sep}`) && existsSync(path)) {
    if (statSync(path).isDirectory()) {
      if (!pathname.endsWith("/")) {
        response.writeHead(301, { Location: `${pathname}/` }).end();
        return;
      }
      path = join(path, "index.html");
    }
    if (existsSync(path)) return send(response, 200, path);
  }

  send(response, 404, join(DIST, "404.html"));
}).listen(4321, "127.0.0.1", () => console.log("http://localhost:4321"));
