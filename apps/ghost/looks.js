// How the editor looks in each genre. `still` is the paper of most of a song; `hot` that of its drops, when `heat` stands at 1.
// ink the code, dim what is asleep or only holds it together, tune the notes that sound, gone and come the two sides of a change.

export const LOOKS = {
  trap: {
    weight: 500, loud: 750, slant: "normal", lead: 1.62,
    still: { paper: "#f1ede3", ink: "#23201b", dim: "#a39b8b", tune: "#d8431f", gone: "#c5291f", come: "#1d7a46" },
    hot: { paper: "#d8431f", ink: "#fff4e4", dim: "#f3a284", tune: "#23201b", gone: "#5c0f06", come: "#fff4e4" },
  },
  "witch house": {
    weight: 400, loud: 700, slant: "italic", lead: 1.78,
    still: { paper: "#17131b", ink: "#cfc3cf", dim: "#665a6b", tune: "#b79cff", gone: "#e0566a", come: "#7fc7a0" },
    hot: { paper: "#b79cff", ink: "#17131b", dim: "#7e68bd", tune: "#17131b", gone: "#8c1230", come: "#0d4a33" },
  },
  dubstep: {
    weight: 650, loud: 850, slant: "normal", lead: 1.5,
    still: { paper: "#101512", ink: "#dbe5dc", dim: "#56645a", tune: "#c8f031", gone: "#ff5a45", come: "#4fd58a" },
    hot: { paper: "#c8f031", ink: "#101512", dim: "#87a31c", tune: "#101512", gone: "#b3200f", come: "#0b5a30" },
  },
  "black metal": {
    weight: 300, loud: 600, slant: "normal", lead: 1.55,
    still: { paper: "#f6f7f7", ink: "#0c0d0e", dim: "#a9aeb1", tune: "#0c0d0e", gone: "#b3171d", come: "#30705a" },
    hot: { paper: "#0c0d0e", ink: "#f6f7f7", dim: "#666c70", tune: "#f6f7f7", gone: "#ff5257", come: "#7fc7ab" },
  },
  breakcore: {
    weight: 600, loud: 800, slant: "normal", lead: 1.42,
    still: { paper: "#ffd7e4", ink: "#1a1fae", dim: "#a58fc9", tune: "#e4005a", gone: "#c70039", come: "#00745a" },
    hot: { paper: "#1a1fae", ink: "#ffe9f0", dim: "#7f7fe0", tune: "#ff4d92", gone: "#ff8f9f", come: "#7df0c0" },
  },
};
