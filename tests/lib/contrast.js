// WCAG 2.2 relative luminance and contrast ratio, from final sRGB hexes.

export const AA_TEXT = 4.5;
export const AA_GRAPHIC = 3;

function channel(value) {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((at) =>
    channel(Number.parseInt(hex.slice(at, at + 2), 16))
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

/** The colour seen when `top` is painted at `alpha` over `bottom`, in sRGB. */
export function composite(top, bottom, alpha) {
  const channels = [1, 3, 5].map((at) => {
    const [a, b] = [top, bottom].map((hex) =>
      Number.parseInt(hex.slice(at, at + 2), 16)
    );
    return Math.round(a * alpha + b * (1 - alpha))
      .toString(16)
      .padStart(2, "0");
  });
  return `#${channels.join("")}`;
}
