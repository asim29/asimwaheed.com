import { readFileSync } from "node:fs";
import { join } from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { DIST, assertDistExists } from "./helpers";

let policy: Map<string, string[]>;

beforeAll(() => {
  assertDistExists();
  const line = readFileSync(join(DIST, "_headers"), "utf-8")
    .split("\n")
    .find((l) => l.trimStart().startsWith("Content-Security-Policy:"));
  if (!line) throw new Error("dist/_headers declares no CSP");

  policy = new Map(
    line
      .slice(line.indexOf(":") + 1)
      .split(";")
      .map((directive) => {
        const [name, ...sources] = directive.trim().split(" ");
        return [name, sources];
      })
  );
});

// Cloudflare injects its scripts at the edge, so nothing in the build shows them
// being blocked. The match is exact in both directions: a missing source blocks
// them, and so does an added hash or nonce, because browsers ignore
// 'unsafe-inline' when either is present.
describe("content security policy", () => {
  it("admits Cloudflare's bot detection and Web Analytics scripts, and no other origin", () => {
    expect(policy.get("script-src")?.toSorted()).toEqual([
      "'self'",
      "'unsafe-inline'",
      "https://static.cloudflareinsights.com",
    ]);
  });

  it("lets those scripts report back to this origin only", () => {
    expect(policy.get("connect-src")).toEqual(["'self'"]);
  });
});
