// What the page plays. A genre writes a song for each number, and for the mood one has set.
export const SONGS = [
  { file: "undertow", says: "one wub under everything, as slow as a tide" },
  { file: "black-metal", says: "a wall in the snow, and somebody far off" },
  { file: "ember-court", says: "a kingdom that went out, sung by who is left" },
  { file: "breakcore", says: "a tune that sails while everything under it is cut to pieces" },
  { file: "witch-house", says: "a hymn on a tape that is wearing out" },
  { file: "trap", says: "a bell, a cellar, and an 808 that thinks in long lines" },
  { file: "thall", says: "one heavy string, dead dry, and a light very far over it" },
  { file: "rain-engine", says: "small wheels of metal and wood that never meet twice alike" },
  { file: "vigil", says: "a choir that waits for the morning, and gets it" },
].map((x) => ({ breeds: null, ...x }));
/** All that can be opened: those, and what is no music: every sound by its name. */
export const MENU = [...SONGS, { file: "sounds", breeds: null, says: "every instrument by its name" }];
