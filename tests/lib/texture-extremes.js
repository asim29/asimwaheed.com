// The darkest and lightest pixels, by luminance, of each tile in
// public/textures/ composited over `page` in sRGB, taken texel by texel: scaling
// a tile only averages them. Measure again when a tile or --color-bg changes;
// `sha256` is of the tile measured.

export const TEXTURE = {
  light: {
    tile: "textures/paper-light.webp",
    sha256: "018e6242e47f9d7c6bcaeaf96576fa80f64bd0252eca5d31c06cb5c2dbac40f5",
    page: "#F9F4E9",
    darkest: "#EAE3D6",
    lightest: "#FEFDF8",
  },
  dark: {
    tile: "textures/paper-dark.webp",
    sha256: "e8994869114dc65562141ab6569b98a805a30b7581851e805ad254b5b4d48c82",
    page: "#201D19",
    darkest: "#181613",
    lightest: "#28241F",
  },
};
