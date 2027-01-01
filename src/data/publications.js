// `thumbnail` names the two renderings of the paper's first page in
// public/images/papers/: <name>-112.webp and <name>-224.webp. A paper without
// one is drawn with a blank sheet.
export const peerReviewed = [
  {
    title: "SoK: Colluding Adversaries in Machine Learning Pipelines",
    authors: ["Vasisht Duddu", "Lipeng He", "Asim Waheed", "N. Asokan"],
    venue: "USENIX Security Symposium",
    shortVenue: "USENIX Security",
    thumbnail: "sok",
    year: 2026,
    links: {
      paper:
        "https://www.usenix.org/conference/usenixsecurity26/presentation/duddu",
      arxiv: "https://arxiv.org/abs/2606.10091",
      artifact: "https://doi.org/10.5281/zenodo.20429643",
    },
  },
  {
    title:
      "GrOVe: Ownership Verification of Graph Neural Networks Using Embeddings",
    authors: ["Asim Waheed", "Vasisht Duddu", "N. Asokan"],
    venue: "IEEE Symposium on Security and Privacy",
    shortVenue: "IEEE S&P",
    thumbnail: "grove",
    year: 2024,
    links: {
      paper:
        "https://www.computer.org/csdl/proceedings-article/sp/2024/313000a050/1RjEaorRYLC",
      arxiv: "https://arxiv.org/abs/2304.08566",
      code: "https://github.com/ssg-research/GrOVe",
      video: "https://youtu.be/jq25gEOjrCE",
    },
  },
  {
    title:
      "Auditing Framework APIs via Inferred App-side Security Specifications",
    authors: ["Parjanya Vyas", "Asim Waheed", "Yousra Aafer", "N. Asokan"],
    venue: "USENIX Security Symposium",
    shortVenue: "USENIX Security",
    thumbnail: "apis",
    year: 2023,
    links: {
      paper:
        "https://www.usenix.org/conference/usenixsecurity23/presentation/vyas",
    },
  },
  {
    title:
      "Darwin’s Theory of Censorship: Analysing the Evolution of Censored Topics with Dynamic Topic Models",
    authors: [
      "Asim Waheed*",
      "Sara Qunaibi*",
      "Diogo Barradas",
      "Zachary Weinberg",
    ],
    venue: "Workshop on Privacy in the Electronic Society (WPES)",
    shortVenue: "WPES",
    thumbnail: "darwin",
    year: 2022,
    links: {
      paper: "https://dl.acm.org/doi/10.1145/3559613.3563206",
      code: "https://github.com/dmbb/dynamic_topic_modelling_of_censorship",
    },
  },
  {
    title:
      "T-Miner: A Generative Approach to Defend Against Trojan Attacks on DNN-based Text Classification",
    authors: [
      "Ahmadreza Azizi",
      "Ibrahim Asadullah Tahmid",
      "Asim Waheed",
      "Neal Mangaokar",
      "Jiameng Pu",
      "Mobin Javed",
      "Chandan K. Reddy",
      "Bimal Viswanath",
    ],
    venue: "USENIX Security Symposium",
    shortVenue: "USENIX Security",
    thumbnail: "tminer",
    year: 2021,
    links: {
      paper:
        "https://www.usenix.org/conference/usenixsecurity21/presentation/azizi",
      arxiv: "https://arxiv.org/abs/2103.04264",
      code: "https://github.com/reza321/T-Miner",
    },
  },
];

export const preprints = [
  {
    title:
      "Amulet: A Python Library for Assessing Interactions Among ML Defenses and Risks",
    authors: ["Asim Waheed", "Vasisht Duddu", "Rui Zhang", "Sebastian Szyller"],
    venue: "arXiv preprint",
    shortVenue: "arXiv",
    thumbnail: "amulet",
    year: 2025,
    links: {
      arxiv: "https://arxiv.org/abs/2509.12386",
      code: "https://github.com/ssg-research/amulet",
      pypi: "https://pypi.org/project/amuletml/",
    },
  },
];
