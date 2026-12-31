// What the studio opens. A genre writes a song for each number, and some of them for two.
/** The genres whose songs have children, each with the voice that a song of it is known by: a child is to become another in that, and by a rule of its own. */
const LIVES_BY = { trap: "tune", breakcore: "knife", dubstep: "talk" };
export const SONGS = ["breakcore", "dubstep", "deep-dubstep", "longwave", "riddim", "tearout", "breakstep", "trap", "thall", "black-metal", "dungeon-synth", "baroque", "witch-house", "witchstep", "witchbreak"].map((file) => ({ file, breeds: LIVES_BY[file] ?? null }));
/** What stands in the menu: all of those, and what is no music: every sound by its name. */
export const MENU = [...SONGS, { file: "sounds", breeds: null }];
