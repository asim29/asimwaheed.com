export function timelineItem(dates, role, workplace, href, text) {
  return `<li class="timeline-entry">
  <div class="timeline-dates">${dates}</div>
  <h2 class="timeline-role"><span class="timeline-title">${role}</span>, <a class="timeline-workplace" href="${href}" target="_blank" rel="noopener noreferrer">${workplace}</a></h2>
  <p>
    ${text}
  </p>
</li>`;
}
