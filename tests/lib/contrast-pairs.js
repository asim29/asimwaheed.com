// Every foreground the site draws, on every surface it is drawn on. Add a row
// when a component puts a colour on a new ground.
//
// Each floor sits above WCAG 2.2 AA (4.5 for text, 3 for graphics) to leave room
// for a background texture. No text pair uses the large-text allowance.

export const TEXT_FLOOR = 4.6;
export const GRAPHIC_FLOOR = 3.1;

const onPage = "--color-bg";
const manila = "--color-surface";
const card = "--color-surface-raised";
const recessed = "--color-surface-muted";
const collapsed = "--color-surface-chip";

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
  ...text("text", [onPage], "name, nav, headings, body, lead, Menu"),
  ...text("text", [card], "card titles, authors, sheet rows, postcard"),
  ...text("text", [manila], "active tab label"),
  ...text("text", [collapsed], "collapsed card title"),
  ...text("text-muted", [onPage], "years, captions, footer meta, idle nav"),
  ...text("text-muted", [card], "venue, arXiv number, CV label"),
  ...text("text-muted", [manila], "count line, year-rail labels"),
  ...text("text-muted", [recessed], "inactive tab label"),
  ...text("text-muted", [collapsed], "collapsed card year and venue"),
  ...text("link", [onPage], "body and footer links, organisation names"),
  ...text("link", [card], "paper, arXiv, code, CV and email links"),
  ...text("link-hover", [onPage, card], "hovered link"),
  ...text("on-accent-fill", ["--color-accent-fill"], "pronunciation pill"),
  ...text("slate-950", ["--color-highlight"], "selected text"),
  ...graphic("text", [onPage], "theme toggle icon"),
  ...graphic("accent", [onPage], "timeline dots and line, accented toggle"),
  ...graphic("accent", [manila], "year-rail thumb on the folder"),
  ...graphic("accent", ["--color-border"], "year-rail thumb on its track"),
  ...graphic("link-hover", [onPage, card, manila, recessed], "focus ring"),
  ...graphic("link", [onPage, card], "underline on a link in running text"),
];
