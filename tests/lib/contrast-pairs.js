// Every foreground the site draws, on every surface it is drawn on. Add a row
// when a component puts a colour on a new ground.
//
// Each floor sits above WCAG 2.2 AA (4.5 for text, 3 for graphics) to leave room
// for a background texture. No text pair uses the large-text allowance.

export const TEXT_FLOOR = 4.6;
export const GRAPHIC_FLOOR = 3.1;

const onPage = "--color-bg";
const folder = "--color-surface";
const card = "--color-surface-raised";
// The wide screen's is mixed from two roles in publications.css.
const idleTab = "--folder-tab-idle";
// A folded paper, wide screen or phone.
const shade = "--color-surface-shaded";
const phoneIdleTab = "--color-folder-tab";

function rows(floor, foreground, surfaces, where) {
  return surfaces.map((surface) => ({
    foreground: `--color-${foreground}`,
    surface,
    floor,
    where,
  }));
}

const text = (...args) => rows(TEXT_FLOOR, ...args);
const graphic = (...args) => rows(GRAPHIC_FLOOR, ...args);

export const PAIRS = [
  ...text(
    "text",
    [onPage],
    "name, nav, headings, body, lead, Menu, footer links"
  ),
  ...text("text", [card], "card titles, authors, links, postcard"),
  ...text("text", [folder], "active tab label"),
  ...text("text", [shade], "folded paper title"),
  ...text("on-surface-muted", [phoneIdleTab], "phone inactive tab label"),
  ...text("text-muted", [onPage], "years, captions, footer meta, menu email"),
  ...text("text-muted", [card], "venue, arXiv number, CV label"),
  ...text("on-surface-muted", [folder], "count line, year-rail labels"),
  ...text("on-surface-muted", [idleTab], "inactive tab label"),
  ...text("text-muted", [shade], "folded paper year and venue"),
  ...text("accent", [onPage], "timeline workplaces"),
  ...text("link", [onPage], "body links"),
  ...text("link", [card], "paper, arXiv, code, CV and email links"),
  ...text("link-hover", [onPage, card], "hovered link"),
  ...text("on-accent-fill", ["--color-accent-fill"], "pronunciation pill"),
  ...text("on-highlight", ["--color-highlight"], "selected text"),
  ...graphic("text", [onPage], "theme toggle icon"),
  ...graphic("accent", [onPage], "timeline dots and line, accented toggle"),
  ...graphic("accent", [card], "postcard stamp and postmark"),
  ...graphic("accent", [folder], "year-rail thumb on the folder"),
  ...graphic(
    "accent",
    ["--color-folder-track"],
    "year-rail thumb on its track"
  ),
  {
    foreground: "--color-folder-bar",
    surface: folder,
    floor: GRAPHIC_FLOOR,
    where: "phone position bar on the folder",
  },
  ...graphic(
    "link-hover",
    [phoneIdleTab],
    "focus ring on the phone's idle tab"
  ),
  ...graphic("link-hover", [onPage, card, folder, idleTab], "focus ring"),
];
