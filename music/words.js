// A word as the event of a song: who sings has it on one note, and has said nothing before.

const said = (line, which, change) => { const e = line.events.at(which); return line.map((x) => (x === e ? { ...x, ...change(x) } : x)); };
/** A line whose first note says a word. */
export const saysFirst = (line, word) => said(line, 0, () => ({ tone: word }));
/** A line whose last note says a word and is held to the line's end; it comes in when so much of that time (0 to 1) is over. */
export const saysLast = (line, word, late = 0) => said(line, -1, (e) => { const long = line.len.minus(e.at); return { tone: word, at: e.at.plus(long.times(late)), dur: long.times(1 - late) }; });
