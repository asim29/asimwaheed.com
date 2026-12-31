import { icon } from "../components/icon.js";
import { postage } from "../components/postage.js";
import { sectionStamp } from "../components/section-stamp.js";
import { EMAIL } from "../site.js";

const [user, domain] = EMAIL.split("@");
const lastDot = domain.lastIndexOf(".") + 1;

export const collaborate = {
  route: "/collaborate/",
  file: "collaborate/index.html",
  title: "Collaborate",
  description:
    "Research collaboration, ML security consulting, and student mentoring.",
  stylesheets: ["/css/collaborate.css"],
  body: `<div class="collaborate">
  <section class="offer">
    <h2 id="joint-research">${sectionStamp("users")}Joint Research</h2>
    <p>
      I enjoy collaborating on problems in ML security, privacy, and fairness, especially work that takes empirical evaluation seriously and stays honest about what happens outside clean benchmark settings.
      I work best in collaborations that are direct and discussion-driven rather than overly formal, and I’m always glad to team up across adjacent areas.
    </p>
  </section>

  <section class="offer">
    <h2 id="consulting">${sectionStamp("shield-search")}Consulting</h2>
    <p>
      I work with teams building or deploying ML systems who want a clear-eyed look at their security and privacy risks.
      Usually that means tightening threat models, stress-testing defenses before an attacker does, and separating risks that actually apply to your setup from whatever is trending on arXiv that week.
    </p>
  </section>

  <section class="offer">
    <h2 id="mentoring">${sectionStamp("seedling")}Mentoring</h2>
    <p>
      I’m happy to chat with students and early-career researchers about research direction, grad school applications, and whether a PhD even makes sense for what they want to do.
      I especially enjoy hearing from students at my alma mater, LUMS, or anyone trying to break into ML security and privacy.
    </p>
  </section>

  <section class="paper postcard">
    <div class="postcard-face">
      ${postage()}
      <h2 id="reaching-out" class="sr-only">Reaching Out</h2>
      <p>
        If any of this sounds useful, send me an email.
        No formal pitch needed. A short note with a bit of context is more than enough.
      </p>
      <p class="postcard-address">
        <a href="mailto:${EMAIL}">${user}@<wbr>${domain.slice(0, lastDot)}<span>${domain.slice(lastDot)}${icon("arrow-up-right")}</span></a>
      </p>
    </div>
  </section>
</div>`,
};
