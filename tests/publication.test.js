import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { publication } from "../src/components/publication.js";
import { publicationGroup } from "../src/components/publication-group.js";

const PAPER = {
  title: "A Paper",
  authors: ["Ada Lovelace", "Asim Waheed"],
  venue: "Some Venue",
  shortVenue: "SV",
  year: 2025,
  links: { paper: "https://example.org/paper" },
};

describe("publication", () => {
  it("bolds only the site owner", () => {
    const html = publication(PAPER);
    assert.ok(
      html.includes("Ada Lovelace, <strong>Asim Waheed</strong></span><br>")
    );
  });

  it("explains the asterisk when an author contributed equally", () => {
    const html = publication({
      ...PAPER,
      authors: ["Asim Waheed*", "Ada Lovelace*"],
    });
    assert.ok(
      html.includes("<strong>Asim Waheed</strong>*, Ada Lovelace*</span><br>")
    );
    assert.ok(html.includes("Some Venue · 2025 · * equal contribution"));
    assert.ok(!publication(PAPER).includes("equal contribution"));
  });

  it("draws a blank sheet for a paper that names no thumbnail", () => {
    assert.ok(
      publication(PAPER).includes(
        '<span class="publication-thumbnail" aria-hidden="true"></span>'
      )
    );
  });

  it("covers the card with the arXiv link wherever it is listed", () => {
    const html = publication({
      ...PAPER,
      links: { ...PAPER.links, arxiv: "https://arxiv.org/abs/2501.00001" },
    });
    assert.equal(html.split('class="publication-cover"').length, 2);
    assert.ok(
      html.includes(
        'class="publication-cover" href="https://arxiv.org/abs/2501.00001"'
      )
    );
  });

  it("covers the card with no link when there is neither arXiv nor paper", () => {
    const html = publication({
      ...PAPER,
      links: { code: "https://example.org/code" },
    });
    assert.ok(!html.includes("publication-cover"));
  });

  it("writes arXiv and PyPI as they are named", () => {
    const html = publication({
      ...PAPER,
      links: {
        arxiv: "https://arxiv.org/abs/2501.00001",
        pypi: "https://pypi.org/project/x/",
        code: "https://example.org/code",
      },
    });
    for (const label of [">arXiv</a>", ">PyPI</a>", ">code</a>"]) {
      assert.ok(html.includes(label), label);
    }
  });

  it("escapes characters that would break the markup", () => {
    const html = publication({
      ...PAPER,
      title: "Privacy & <Security>",
      links: { paper: 'https://example.org/?a=1&b="2"' },
    });
    assert.ok(html.includes("Privacy &amp; &lt;Security&gt;"));
    assert.ok(
      html.includes('href="https://example.org/?a=1&amp;b=&quot;2&quot;"')
    );
  });
});

describe("publicationGroup", () => {
  it("orders papers newest first wherever they were added", () => {
    const html = publicationGroup("Preprints", [
      { ...PAPER, title: "Older", year: 2021 },
      { ...PAPER, title: "Newer", year: 2026 },
    ]);
    assert.ok(html.indexOf("Newer") < html.indexOf("Older"));
  });
});
