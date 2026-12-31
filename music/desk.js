// The desk a song has: rooms and echoes by names of its own, who sends to them, and what moves.
//
//   desk: { hall: room({ seconds: 5 }), dub: echo({ beats: 3 / 4, again: 0.6, into: "hall" }) }
//   players: { tune: cello({ hall: -9 }) }                            so many dB of it, from behind its fader
//   yield { ..., move: { tune: { level: [-12, 0], dub: [-40, -6] }, dub: { again: [0.4, 0.9] } } }
//
// A song that names none has today's two, `room` and `echo`, as its `master` says them. One that names its own has those and no
// others: a player's own `room` and `echo` go to what is called that there, and to nobody if nothing is.

import { asked, laid } from "../players/dsp.js";

/** The most a desk may hold, and the longest an echo may wait (seconds): so it stays under 40 MB. */
const MOST = 8, LONGEST = 12;
/** How loud what goes from one into another is, where only its name is said: so loud (times). */
export const INTO = 0.3;
/** What is no longer heard (dB). */
export const SILENT = -60;

const within = (what, x, low, high) => { if (!(typeof x === "number" && x >= low && x <= high)) throw new RangeError(`${what} goes from ${low} to ${high}, not ${JSON.stringify(x)}`); };
/** What `into` says, as `{ name: dB }`; nothing for as loud as usual. */
const goes = (into) => {
  const all = typeof into === "string" ? { [into]: null } : into ?? {};
  for (const [name, x] of Object.entries(all)) if (x !== null) within(`how loud something goes into ${name}`, x, SILENT, 12);
  return Object.freeze(all);
};
const made = (kind, said, is) => Object.freeze({ kind, said: Object.freeze({ ...said }), ...is, into: goes(said.into) });

/** A room: `seconds` until what is said in it is gone, how `dark` it is, its `size` (a closet 0.2, a hall 1, a cathedral 2.5), and what it goes `into`. It may hear only what lies `over` so many Hz, for lows would blur what is quick, and `under` so many. */
export function room(said = {}) {
  const { seconds = 2.2, dark = 0.4, size = 1.1, over = 0, under = 0 } = said;
  if (over) within("a room hears what is over so many Hz: that", over, 20, 2000);
  if (under) within("a room hears what is under so many Hz: that", under, Math.max(500, 2 * over), 20000);
  within("a room's seconds", seconds, 0.05, 20); within("how dark a room is", dark, 0, 0.95); within("a room's size", size, 0.1, 4);
  return made("room", said, { seconds, dark, size, over, under });
}
/** An echo from side to side, `beats` apart whatever the pace: how much of it is said `again` (from 1 on it swells, and tears before it runs away), how `dark` it gets, and what it goes `into`. */
export function echo(said = {}) {
  const { beats = 3 / 4, again = 0.42, dark = 0.65 } = said;
  within("an echo's beats", beats, 1 / 32, 8); within("how much of an echo is said again", again, 0, 1.5); within("how dark an echo gets", dark, 0, 0.95);
  return made("echo", said, { beats, again, dark });
}

/** Words that a strip, a section or some player has already: a send by that name would be another thing. */
const TAKEN = new Set(`level pan duck cut octave loose rings drums press trim make can again into name bars heat over sweep gap key pace move meter desk
  drive ring glide grit sub goes detune open players pick bright worn stop thin round bark tremolo speed chime chiff spin ping click by on seed stands others body wind size says of
  hard wide motor id parts singers undertone overtone voiced who choir words vowel each joins vibrato scoop breath effort attack release shape voices fall wave res env decay mix
  drone ensemble mute rig hands`.split(/\s+/));

/** A song's desk, looked through: each after all that goes into it, or a word on why it cannot be. */
export function desked(desk, players, master) {
  if (!desk) return null;
  const names = Object.keys(desk), no = (why) => { throw new RangeError(`the desk: ${why}`); };
  if (names.length > MOST) no(`${names.length} rooms and echoes, and ${MOST} are the most`);
  for (const name of names) {
    if (!/^[A-Za-z_$][\w$]*$/.test(name) || TAKEN.has(name) || name in players) no(`"${name}" is somebody else's word: call that one something else`);
    if (!["room", "echo"].includes(desk[name]?.kind)) no(`"${name}" is neither a room({ seconds }) nor an echo({ beats })`);
    for (const to of Object.keys(desk[name].into)) if (!names.includes(to)) no(`${name} goes into "${to}", which is not there`);
  }
  const twice = ["room", "dark", "size", "echo", "again"].filter((x) => x in master);
  if (twice.length) no(`it says itself what its rooms and echoes are, and the master says ${twice.join(", ")} too`);
  const out = {}, left = new Set(names);
  while (left.size) {
    const next = [...left].find((name) => ![...left].some((other) => name in desk[other].into));
    if (!next) no(`${[...left].join(" and ")} go into each other, and it would never end`);
    out[next] = desk[next]; left.delete(next);
  }
  return Object.freeze(out);
}
/** An echo that would have to remember for too long, at a pace a song has. */
export function remembers(desk, bpm, slowest) {
  for (const [name, { kind, beats }] of Object.entries(desk ?? {})) if (kind === "echo" && (beats * 60) / bpm / slowest > LONGEST) throw new RangeError(`the desk: ${name} would wait ${Math.round((beats * 60) / bpm / slowest)} s where the song is slowest, and ${LONGEST} are the most`);
}

/** How loud a player sends to what is called that (dB), or nothing: as he was asked for, or as he was changed after that. */
export function sent(player, name) {
  if (Object.hasOwn(player, name)) return player[name];
  const it = asked.get(player.make), said = it ? it.given.at(-1) : laid.get(player.make);
  return typeof said === "object" ? said?.[name] : undefined;
}

/** What may be moved, and from where to where. */
const LIMITS = { level: [SILENT, 12], pan: [-1, 1], again: [0, 1.5] };
/** What a section moves, looked through: `{ who: { what: [points] } }`, or nothing. A single number stands for as long as the section does. */
export function moved(where, move, players, desk) {
  if (move === undefined || move === null) return null;
  const there = desk ? Object.keys(desk) : ["room", "echo"], no = (why) => { throw new RangeError(`${where}: ${why}`); };
  if (typeof move !== "object") no("move wants { who: { level: [-12, 0] } }");
  return Object.fromEntries(Object.entries(move).map(([who, all]) => {
    const own = who in players, fx = there.includes(who);
    if (!own && !fx) no(`nobody called "${who}" can be moved (there are ${[...Object.keys(players), ...there].join(", ")})`);
    if (own && fx) no(`"${who}" is a player and stands on the desk too: which of them is to be moved?`);
    const can = own ? ["level", "pan", ...there] : ["level", ...((desk ? desk[who].kind : who) === "echo" ? ["again"] : []), ...(desk ? Object.keys(desk[who].into) : who === "echo" ? ["room"] : [])];
    return [who, Object.fromEntries(Object.entries(all ?? {}).map(([what, points]) => {
      if (!can.includes(what)) no(`${who} has no "${what}" to move (there is ${can.join(", ")})`);
      const line = [points].flat(), [low, high] = LIMITS[what] ?? LIMITS.level;
      if (!line.length || line.length > 64) no(`${who}'s ${what} moves by 1 to 64 points, not ${line.length}`);
      for (const x of line) within(`${where}: ${who}'s ${what}`, x, low, high);
      return [what, line];
    }))];
  }));
}
