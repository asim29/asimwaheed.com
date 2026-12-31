// The darkest and lightest pixels, by luminance, of each tile in
// public/textures/ composited over `page` in sRGB, taken texel by texel: scaling
// a tile only averages them. Measure again when a tile or --color-bg changes;
// `sha256` is of the tile measured.

export const TEXTURE = {
  light: {
    tile: "textures/paper-light.webp",
    sha256: "2c93536346b4f10b2c9a30f4567df11b7f38305e49da8e00f4530c70c7d8939a",
    page: "#F9F4E9",
    darkest: "#EEE7DA",
    lightest: "#FDFBF5",
  },
  dark: {
    tile: "textures/paper-dark.webp",
    sha256: "96b33955c59bba3194e6edbe96909f37eddce1415a95bd558357a6115f8f5b8a",
    page: "#201D19",
    darkest: "#141210",
    lightest: "#2D2822",
  },
};
