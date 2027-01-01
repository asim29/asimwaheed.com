import { OWNER } from "../site.js";

const heading = "Hi, I’m Asim";

export const home = {
  route: "/",
  file: "index.html",
  title: OWNER,
  heading,
  description:
    "PhD researcher at the University of Waterloo working on machine learning security, privacy, and provenance.",
  stylesheets: ["/css/home.css"],
  body: `<div class="intro">
  <figure class="portrait">
    <div class="portrait-print">
      <img src="/images/AsimPhoto-276.webp" srcset="/images/AsimPhoto-276.webp 276w, /images/AsimPhoto-552.webp 552w" sizes="(width <= 45rem) 10.5rem, 17rem" alt="Portrait of ${OWNER}" width="276" height="368" fetchpriority="high" decoding="async">
    </div>
    <figcaption class="portrait-caption">PhD student @ <span>University of Waterloo</span></figcaption>
  </figure>

  <div class="intro-text">
    <div class="greeting">
      <h1 class="greeting-heading">${heading}</h1>
      <p class="pronunciation"><span class="sr-only">Pronounced </span><span lang="en-fonipa">/ˈɑːsɪm/</span></p>
    </div>

    <p>
      I’m a Computer Science PhD student at the
      <a href="https://cs.uwaterloo.ca/" target="_blank" rel="noopener noreferrer">University of Waterloo</a> in the
      <a href="https://crysp.uwaterloo.ca/" target="_blank" rel="noopener noreferrer">Cryptography, Security, and Privacy Group (CrySP)</a>,
      advised by
      <a href="https://cs.uwaterloo.ca/~fkerschb/" target="_blank" rel="noopener noreferrer">Florian Kerschbaum</a>
      and
      <a href="https://asokan.org/asokan/" target="_blank" rel="noopener noreferrer">N. Asokan</a>.
    </p>

    <p>
      I work on machine learning security and privacy, focusing on whether the field’s core building blocks actually hold up under realistic assumptions.
      Lately, that means audio watermarking, LLM fingerprinting, and stress-testing LLM-as-a-judge setups that break the moment an attacker knows there’s a judge.
    </p>

    <p>
      Earlier projects of mine include ownership verification for graph neural networks (<a href="https://www.computer.org/csdl/proceedings-article/sp/2024/313000a050/1RjEaorRYLC" target="_blank" rel="noopener noreferrer">GrOVe</a>), ML-based Android API auditing, and <a href="https://github.com/ssg-research/amulet" target="_blank" rel="noopener noreferrer">Amulet</a>, an open-source library for benchmarking ML attacks and defenses without wrestling a dozen incompatible research repos.
    </p>

    <p>
      If you’re curious how I ended up here, see my <a href="/work/">work</a>, or browse my <a href="/publications/">publications</a>.
    </p>
  </div>
</div>`,
};
