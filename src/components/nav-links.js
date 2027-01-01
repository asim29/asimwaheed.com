const LINKS = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/publications", label: "Publications" },
  { href: "/collaborate", label: "Collaborate" },
];

export function navLinks(route) {
  return LINKS.map(({ href, label }) => {
    const own = href === "/" ? href : `${href}/`;
    const [active, current] =
      own === route ? [" active", ' aria-current="page"'] : ["", ""];
    return `<a class="nav-link${active}"${current} href="${href}" data-label="${label}">${label}</a>`;
  }).join("\n");
}
