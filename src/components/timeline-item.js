export function timelineItem(dates, role, workplace, text) {
  return `<li class="timeline-entry">
  <div class="timeline-dates">${dates}</div>
  <h2 class="timeline-role"><span class="timeline-title">${role}</span>, <span class="timeline-workplace">${workplace}</span></h2>
  <p>
    ${text}
  </p>
</li>`;
}
