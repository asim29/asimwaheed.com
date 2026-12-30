import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readSiteFile } from "./lib/site.js";

const line = readSiteFile("_headers")
  .split("\n")
  .find((l) => l.trimStart().startsWith("Content-Security-Policy:"));
assert.ok(line, "public/_headers declares no CSP");

const policy = new Map(
  line
    .slice(line.indexOf(":") + 1)
    .split(";")
    .map((directive) => {
      const [name, ...sources] = directive.trim().split(" ");
      return [name, sources];
    })
);

// Cloudflare injects its scripts at the edge, so nothing in this repository
// shows them being blocked. The match is exact in both directions: a missing
// source blocks them, and so does an added hash or nonce, because browsers
// ignore 'unsafe-inline' when either is present.
describe("content security policy", () => {
  it("admits Cloudflare's bot detection and Web Analytics scripts, and no other origin", () => {
    assert.deepEqual(policy.get("script-src")?.toSorted(), [
      "'self'",
      "'unsafe-inline'",
      "https://static.cloudflareinsights.com",
    ]);
  });

  it("lets those scripts report back to this origin only", () => {
    assert.deepEqual(policy.get("connect-src"), ["'self'"]);
  });
});
