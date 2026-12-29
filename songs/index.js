// What the studio opens. A genre writes a song for each number.
export const SONGS = [
  ...["breakcore", "dubstep", "trap", "thall", "black-metal", "dungeon-synth", "baroque", "witch-house", "living"].map((file) => ({ file, numbered: true })),
  { file: "salt-lantern", numbered: false },
];
