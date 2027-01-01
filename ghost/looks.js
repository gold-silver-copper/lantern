// How the editor looks in each genre. `still` is the paper of most of a song; `hot` that of its drops, when `heat` stands at 1.
// ink the code, dim what is asleep or only holds it together, tune the notes that sound, gone and come the two sides of a change.

export const LOOKS = {
  trap: {
    weight: 500, loud: 750, slant: "normal", lead: 1.62,
    still: { paper: "#f1ede3", ink: "#23201b", dim: "#a39b8b", tune: "#d8431f", gone: "#c5291f", come: "#1d7a46" },
    hot: { paper: "#d8431f", ink: "#fff4e4", dim: "#ffc3a6", tune: "#23201b", gone: "#5c0f06", come: "#fff4e4" },
  },
  "witch house": {
    weight: 400, loud: 700, slant: "italic", lead: 1.78,
    still: { paper: "#17131b", ink: "#cfc3cf", dim: "#665a6b", tune: "#b79cff", gone: "#e0566a", come: "#7fc7a0" },
    hot: { paper: "#b79cff", ink: "#17131b", dim: "#594393", tune: "#17131b", gone: "#8c1230", come: "#0d4a33" },
  },
  dubstep: {
    weight: 650, loud: 850, slant: "normal", lead: 1.5,
    still: { paper: "#101512", ink: "#dbe5dc", dim: "#56645a", tune: "#c8f031", gone: "#ff5a45", come: "#4fd58a" },
    hot: { paper: "#c8f031", ink: "#101512", dim: "#5b7010", tune: "#101512", gone: "#b3200f", come: "#0b5a30" },
  },
  "black metal": {
    weight: 400, loud: 700, slant: "normal", lead: 1.55,
    still: { paper: "#0a0b0c", ink: "#dfe2e3", dim: "#666c70", tune: "#ffffff", gone: "#ff5257", come: "#7fc7ab" },
    hot: { paper: "#f4f5f5", ink: "#0a0b0c", dim: "#7c8286", tune: "#0a0b0c", gone: "#b3171d", come: "#2a6b55" },
  },
  breakcore: {
    weight: 600, loud: 800, slant: "normal", lead: 1.42,
    still: { paper: "#ffd7e4", ink: "#1a1fae", dim: "#8f78bd", tune: "#e4005a", gone: "#c70039", come: "#00745a" },
    hot: { paper: "#1a1fae", ink: "#ffe9f0", dim: "#a3a3f2", tune: "#ff4d92", gone: "#ff8f9f", come: "#7df0c0" },
  },
  // A stairwell at night; and all the lights on.
  listen: {
    weight: 500, loud: 780, slant: "italic", lead: 1.4,
    still: { paper: "#1f2b33", ink: "#e9e2cf", dim: "#71838c", tune: "#ffc44d", gone: "#ff6f5e", come: "#86d6a4" },
    hot: { paper: "#ffc44d", ink: "#1f2b33", dim: "#96701c", tune: "#a8182f", gone: "#8c1226", come: "#0f5a3c" },
  },
};
