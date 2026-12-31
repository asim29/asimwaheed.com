import { OWNER } from "../site.js";

export const home = {
  route: "/",
  file: "index.html",
  title: OWNER,
  description:
    "PhD researcher at the University of Waterloo working on machine learning security, privacy, and provenance.",
  stylesheets: ["/css/home.css"],
  body: `<div class="intro">
  <img class="intro-photo" src="/images/AsimPhoto-220.webp" alt="Portrait of Asim Waheed" width="220" height="220" loading="lazy" decoding="async">

  <div class="intro-text">
    <p>
      Hi, I’m <strong>Asim</strong> (/ˈɑːsɪm/).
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
      If you’re curious how I ended up here, see my <a href="/work">work</a>, or browse my <a href="/publications">publications</a>.
    </p>
  </div>
</div>`,
};
