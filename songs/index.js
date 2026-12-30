// What the studio opens. A genre writes a song for each number, and some of them for two (`breeds`).
const BREEDS = ["breakcore", "dubstep", "trap"];
export const SONGS = [
  ...["breakcore", "dubstep", "trap", "thall", "black-metal", "dungeon-synth", "baroque", "witch-house", "living"].map((file) => ({ file, numbered: true, breeds: BREEDS.includes(file) })),
  { file: "salt-lantern", numbered: false, breeds: false },
];
