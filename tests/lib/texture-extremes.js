// The darkest and lightest pixels, by luminance, of each tile in
// public/textures/ composited over `page` in sRGB, taken texel by texel: scaling
// a tile only averages them. Measure again when a tile or --color-bg changes;
// `sha256` is of the tile measured.

export const TEXTURE = {
  light: {
    tile: "textures/paper-light.webp",
    sha256: "aa8292265d6bd7051daf75d188e498119da4a2bf9a254e3cdd277a045039a5e3",
    page: "#F9F4E9",
    darkest: "#E9E1D3",
    lightest: "#FEFEFA",
  },
  dark: {
    tile: "textures/paper-dark.webp",
    sha256: "e8994869114dc65562141ab6569b98a805a30b7581851e805ad254b5b4d48c82",
    page: "#201D19",
    darkest: "#181613",
    lightest: "#28241F",
  },
};
