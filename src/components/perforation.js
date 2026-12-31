/**
 * The outline of a perforated rectangle, drawn clockwise from its top left
 * corner: `across` and `down` half-circle notches along the sides, with a whole
 * tooth between each pair and at every corner.
 */
export function perforation(x, y, { across, down, tooth, notch }) {
  const side = (dx, dy, notches) => {
    const flat = `l${dx * tooth} ${dy * tooth}`;
    const bite = `a${notch / 2} ${notch / 2} 0 0 0 ${dx * notch} ${dy * notch}`;
    return `${`${flat}${bite}`.repeat(notches)}${flat}`;
  };
  const sides = [
    side(1, 0, across),
    side(0, 1, down),
    side(-1, 0, across),
    side(0, -1, down),
  ];
  return `M${x} ${y}${sides.join("")}z`;
}
