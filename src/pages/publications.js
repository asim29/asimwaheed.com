import { publicationFolder } from "../components/publication-folder.js";
import { peerReviewed, preprints } from "../data/publications.js";

const title = "Publications";

export const publications = {
  route: "/publications/",
  file: "publications/index.html",
  title,
  description: "Research publications",
  stylesheets: ["/css/publications.css"],
  modules: ["/js/publications.js"],
  body: `${publicationFolder([
    { heading: "Peer-reviewed", papers: peerReviewed },
    { heading: "Preprints", papers: preprints },
  ])}`,
};
