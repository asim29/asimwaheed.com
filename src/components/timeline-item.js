export function timelineItem(dates, text) {
  return `<div class="timeline-item">
  <div class="timeline-marker"></div>
  <div class="timeline-content">
    <div class="timeline-dates">${dates}</div>
    <p>
      ${text}
    </p>
  </div>
</div>`;
}
