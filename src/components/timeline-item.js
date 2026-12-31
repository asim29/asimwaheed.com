export function timelineItem(dates, role, text) {
  return `<li class="timeline-entry">
  <div class="timeline-dates">${dates}</div>
  <h2 class="timeline-role">${role}</h2>
  <p>
    ${text}
  </p>
</li>`;
}
