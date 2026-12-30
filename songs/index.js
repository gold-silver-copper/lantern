// What the studio opens. A genre writes a song for each number, and some of them for two.
/** The genres whose songs have children, each with the voice that a song of it is known by: a child is to become another in that, and by a rule of its own. */
const LIVES_BY = { trap: "tune", breakcore: "knife", dubstep: "talk", "witch-house": "the tape", thall: "riff" };
export const SONGS = [
  ...["breakcore", "dubstep", "trap", "thall", "black-metal", "dungeon-synth", "baroque", "witch-house", "living"].map((file) => ({ file, numbered: true, breeds: LIVES_BY[file] ?? null })),
  { file: "salt-lantern", numbered: false, breeds: null },
];
