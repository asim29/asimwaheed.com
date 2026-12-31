import { publicationGroup } from "../components/publication-group.js";
import { peerReviewed, preprints } from "../data/publications.js";

export const publications = {
  route: "/publications/",
  file: "publications/index.html",
  title: "Publications",
  description: "Research publications",
  stylesheets: ["/css/publications.css"],
  body: `${publicationGroup("Peer-reviewed", peerReviewed)}

${publicationGroup("Preprints", preprints)}`,
};
