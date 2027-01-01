import { icon } from "../components/icon.js";
import { timelineItem } from "../components/timeline-item.js";

export const work = {
  route: "/work/",
  file: "work/index.html",
  title: "Work",
  description: "Background and trajectory",
  stylesheets: ["/css/work.css"],
  body: `<div class="work-intro">
  <p class="work-lead">
    I work at the intersection of machine learning security, privacy, and fairness, mostly by thinking about how things break once theory meets practice.
  </p>

  <div class="paper work-cv">
    <p>
      For the cleaner, better-organized version of my background, see my <a href="/cv/asimwaheed_academic_cv.pdf" target="_blank" rel="noopener noreferrer">CV${icon("arrow-up-right")}</a>.
    </p>
  </div>
</div>

<ol class="timeline">
${timelineItem(
  "2025 – present",
  "PhD",
  "University of Waterloo",
  "https://cs.uwaterloo.ca/",
  `I’m doing my PhD under the supervision of <a href="https://asokan.org/asokan/" target="_blank" rel="noopener noreferrer">N. Asokan</a> and <a href="https://cs.uwaterloo.ca/~fkerschb/" target="_blank" rel="noopener noreferrer">Florian Kerschbaum</a>.
Most of my time goes into audio watermarking, LLM fingerprinting, and seeing how badly LLM-as-a-judge evaluations fall apart when someone actually tries to game the judge.`
)}

${timelineItem(
  "2023 – 2025",
  "Research Assistant",
  "CrySP",
  "https://crysp.uwaterloo.ca/",
  `I worked as a Research Assistant in CrySP, initially using Intel SGX to prove properties like a model’s accuracy or fairness without exposing the model itself.
I later built <a href="https://github.com/ssg-research/amulet" target="_blank" rel="noopener noreferrer">Amulet</a> because evaluating and comparing multiple machine learning security and privacy defenses was unnecessarily painful.`
)}

${timelineItem(
  "2021 – 2023",
  "Master’s",
  "University of Waterloo",
  "https://cs.uwaterloo.ca/",
  `I completed my Master’s under the supervision of <a href="https://asokan.org/asokan/" target="_blank" rel="noopener noreferrer">N. Asokan</a>, who taught me how to not suck at writing papers and sharpened my systems security knowledge.
I wrote a thesis, <em><a href="https://uwspace.uwaterloo.ca/items/c381d81a-701d-4251-82d8-4e6231878021" target="_blank" rel="noopener noreferrer">On Using Embeddings for Ownership Verification of Graph Neural Networks</a></em>, that I think turned out <a href="https://www.computer.org/csdl/proceedings-article/sp/2024/313000a050/1RjEaorRYLC" target="_blank" rel="noopener noreferrer">pretty neat</a>.`
)}

${timelineItem(
  "2020 – 2021",
  "Data Scientist",
  "Data Science Dojo",
  "https://datasciencedojo.com/",
  `I worked as a Data Scientist at <a href="https://datasciencedojo.com/" target="_blank" rel="noopener noreferrer">Data Science Dojo</a>, splitting my time between building applied AI tools for clients and teaching data science to corporate teams and journalists.
Explaining models to rooms full of people who don’t care about loss functions cured me of hiding behind jargon pretty quickly.`
)}

${timelineItem(
  "2016 – 2020",
  "B.S. Computer Science",
  "LUMS",
  "https://www.lums.edu.pk/",
  `I studied Computer Science at <a href="https://www.lums.edu.pk/" target="_blank" rel="noopener noreferrer">Lahore University of Management Sciences (LUMS)</a>, where I got pulled into research measuring internet censorship with <a href="https://web.lums.edu.pk/~mobin/" target="_blank" rel="noopener noreferrer">Mobin Javed</a>.
I later worked with <a href="https://people.cs.vt.edu/vbimal/" target="_blank" rel="noopener noreferrer">Bimal Viswanath</a> at Virginia Tech trying to break a generative defense against NLP backdoors, which led to my <a href="https://www.usenix.org/conference/usenixsecurity21/presentation/azizi" target="_blank" rel="noopener noreferrer">first paper</a>.`
)}
</ol>

<section class="work-other">
  <h2>Other stuff I do</h2>
  <div class="paper ruled">
    <ul>
      <li>
        I’m a <a href="https://athletics.uwaterloo.ca/sports/2026/12/17/strength-conditioning-student-profiles.aspx" target="_blank" rel="noopener noreferrer">Personal Trainer</a> at the University of Waterloo.
      </li>
      <li>
        I teach weekly shuffle dance classes at <a href="https://remixswing.com/" target="_blank" rel="noopener noreferrer">Remix Swing</a>.
      </li>
      <li>
        In a past life, I competed in and coached parliamentary debate and Model UN, which mostly taught me how easy it is to sound convincing without being right.
      </li>
    </ul>
    <p>
      Outside of that, I dance West Coast Swing and take a camera along on backcountry camping trips.
    </p>
  </div>
</section>`,
};
