// The kit keeps four while the voices run long. One mouth owns the floor, even when two others speak through it.
import { MOUTH, hers } from "./his.js";
import { endless } from "./endless.js";
import { Held, raised, seated, unfit } from "./held.js";
import { dec, num, some, wrapped } from "./deal.js";
import { motif } from "./tune.js";
import { tide, adrift } from "./dubstep-tide.js";
import { mill, stalled } from "./dubstep-mill.js";
import { listeners, exchange } from "./dubstep-pair.js";
import { THREADS } from "./dubstep-threads.js";

const plain = {
  open: ["one small sound"], beat: ["feet under the table"], join: ["someone knows the words", "two of us now"],
  rise: ["the floor goes first", "up on tiptoe", "draw it tight"], hole: ["hold your breath", "wait for it", "nothing at all"],
  blow: ["the whole weight", "straight through", "the other side"], answer: ["a different mouth", "it talks back", "same thing in threes"],
  press: ["harder", "kick twice", "a little quicker", "teeth first", "kick it again"], breath: ["one long breath"],
  carry: ["still going", "under the same breath", "it won't let go", "the floor keeps moving"],
  fall: ["let go", "only the tune", "take away the floor"], turn: ["the other way round", "the old tune, elsewhere", "change the ending"], last: ["lights out"],
};
const named = new Set(["titles", "motif", "lead", "voice", "drums", "extra", "throat"]);
const LEADS = [
  ["bell", '"glass"', 4, 53, 91], ["piano", "", 4, 45, 96], ["pluck", "", 5, 57, 98], ["tubular", "", 4, 49, 88],
  ["epiano", "", 4, 48, 90], ["strings", '"violin"', 4, 57, 96, "sings"], ["lead", "", 4, 48, 91], ["bell", '"dark"', 4, 50, 91],
  ["marimba", "", 4, 45, 90], ["harp", "", 4, 45, 93], ["koto", "", 4, 50, 88], ["flute", "", 5, 60, 97, "aches"],
];
const OTHERS = [
  ["voice", '"oh"', 4, 48, 81, "aches"], ["singer", '"alto"', 4, 53, 78, "sings"], ["stab", '"organ"', 4, 48, 85],
  ["strings", '"cello"', 3, 40, 74, "sings"], ["voice", '"oo"', 4, 50, 82], ["trumpet", "", 4, 55, 85, "shines"],
  ["glockenspiel", "", 5, 67, 100], ["singer", '"tenor"', 3, 45, 71], ["scream", '"fry"', 3, 43, 69], ["oboe", "", 4, 58, 86],
];
const MOUTHS = [
  ["yoi", "tear", "growl"], ["growl", "grind", "talk"], ["water", "growl", "radio"], ["talk", "metal", "growl"],
  ["bark", "horn", "grind"], ["horn", "bark", "tear"], ["radio", "talk", "grind"], ["hollow", "tear", "yoi"],
];
const packs = {
  thread: THREADS, lead: LEADS, second: OTHERS, mouth: MOUTHS, kit: ["heavy", "steel", "dub", "tight-heavy"],
  pace: [136, 144, 140, 138, 146, 142, 141], root: ["e", "f", "f#", "g", "g#", "a"], mode: ["minor", "phrygian", "harmonic", "dorian", "minor", "hijaz"],
  meter: [4, 4, 4, 4, 4, 5, 4, 4], kind: ["signal", "knock", "open", "over", "gaps", "toll", "folds", "figure"],
  open: ["stranger", "mirror", "rim", "solo", "distant", "duet", "foot", "slow"], rise: ["roll", "stairs", "wind", "empty", "tap", "voice"],
  fall: ["solo", "slow", "echo", "other", "waltz", "unwind", "bare"], ends: ["wait", "cut", "slow", "reply", "feet", "typed", "toll"],
  blows: [2, 2, 3, 2, 2, 3, 2, 3], order: ["first", "last", "middle", "last", "first"],
  pulse: ["lunge", "knock", "skip", "drag", "late", "three"],
  motion: ["lungs", "ratchet", "valley", "chase", "stair", "brake", "tide", "fold", "pendulum"],
  family: ["throats", "mill", "tide"], clock: ["run", "turn", "sway", "catch"], relation: ["learn", "mock", "interrupt", "vote"], motor: ["orbit", "fold", "double", "wave"],
};

// A repeated note with a space, a held note over the bar, or three tolls against the bar. Keep the answer longer than the pickup.
function hook(kind) {
  return (rand, bars, meter) => {
    const beats = bars * meter, a = rand.pick(3, 5, 5, 8), b = a + rand.pick(-2, -1, 1, 2), usual = rand.pick(5, 7, 8), short = rand.pick(1/2, 1, 3/2);
    const notes = kind === "knock" ? [[a, 1/2], [a, 1/2], [null, short], ["high", 2], [b, 1], ["end", beats - 4 - short]]
      : kind === "signal" ? [[a, short], [b, 2 - short], ["high", beats - 5], [b, 1], ["end", 2]]
      : [["high", 3/2], [a, 3/2], [b, short], [a, 2 - short], ["end", beats - 5]];
    return {
      inputs: [["end", 3], ["high", usual]],
      notes: (end = 3, high = usual) => notes.map(([n, d]) => [n === "end" ? end : n === "high" ? high : n, d]),
      rows: (name, self) => `const ${name} = ${self.head} =>\n${wrapped("  [", notes.map(([n, d]) => `[${n ?? "rest"}, ${num(d)}]`), "]", 3)}`,
    };
  };
}

// Draw a gesture from 0 to 1. A jaw keeps its own way of opening across all its replies.
function gesture(rand, kind) {
  const teeth = rand.int(2, 7), speed = rand.int(5, 24), at = rand.pick(0.2, 0.4, 0.6, 0.8);
  return {
    lungs: `Math.sin(${speed} * t) ** 2`,
    ratchet: rand.pick(`(${teeth} * t) % 1`, `1 - (${teeth} * t) % 1`),
    valley: `Math.abs(t - ${at})`,
    chase: `Math.cos(${speed} * t * t) ** 2`,
    stair: `Math.floor(t * ${teeth}) / ${teeth}`,
    brake: `1 / (1 + ${speed} * t)`,
    tide: `Math.sin(${speed} * t) ** 2 * t`,
    fold: `Math.abs(1 - 2 * (t * ${teeth} % 1))`,
    pendulum: `Math.cos(${speed} * Math.sqrt(t)) ** 4`,
  }[kind];
}

// Every rate curve visits a crawl and a rush. These are different motions, not different speeds of one oscillator.
function breath(rand, kind) {
  const k = rand.int(2, 5), fast = rand.pick(4, 6, 8), slow = rand.pick("1/16", "1/8", "1/4"), triangle = "1 - Math.abs(2 * t - 1)";
  const shape = {
    lungs: `Math.sin(${k} * Math.PI * t) ** 2`, ratchet: `(${k} * t) % 1`, valley: `Math.max(0, 2.5 * Math.abs(t - 0.5) - 0.25)`,
    chase: `Math.abs(Math.sin(${k * 4} * t * t))`, stair: `Math.floor(${k} * t) / ${k}`, brake: `1 / (1 + ${rand.pick(31, 63, 95)} * t)`,
    tide: `Math.abs(Math.cos(${k} * t) * Math.sin(13 * t))`, fold: `(${triangle}) ** 3`, pendulum: `Math.cos(${k * 2} * Math.sqrt(t)) ** 4`,
  }[kind];
  const teeth = rand.chance(0.3) ? "2 * pulse(1 - t)" : `2 * (${gesture(rand, kind)})`;
  const depth = rand.pick("0.6 - pulse(t)", "pulse(t) - 0.25", gesture(rand, kind));
  const bend = [0, ...rand.shuffle([0, 0, rand.pick(2, 3, 5), rand.pick(5, 7), ...Array(rand.int(0, 5)).fill(0)]), 0];
  return {
    fn: () => `const pulse = t =>\n  ${shape}\nconst air = (fast, slow) => t =>\n  slow + (fast - slow) * pulse(t)\nconst speed = air(${fast}, ${slow})`,
    rows: () => `  .play(chase())\n  .into(t => ${teeth})\n  .open(t => ${depth})`,
    tail: [...(["valley", "stair", "brake"].includes(kind) ? [] : [`  .glide([${bend.join(", ")}])`]), `  .grit(t => ${rand.chance(0.5) ? "0.45 + 0.4" : "0.85 - 0.4"} * pulse(t))`],
  };
}

// Two halves of a sentence, of unequal lengths, pass from one throat to another. The last can cut the first short.
function speech(rand, meter, kind) {
  const size = rand.pick(3, 7/2, 4, 5, 11/2), length = rand.pick(7, 8, 9, meter * 2, 11), first = rand.pick(1/2, 1, 3/2), step = rand.pick(2, 3, 5), skip = rand.pick(1, 1, 2, 3);
  const shape = rand.pick("trip", "twice", "lean", "draw", "hop");
  const question = {
    trip: "[1, 2/3], [1, 2/3], [1, 2/3]", twice: "[1, 1/2], [1, 1/2], [1, 1, shake(3)]",
    lean: `[1, ${num(first)}, slide], [${step}, ${num(2 - first)}]`, draw: "[1, 2, hard, shake(1)]", hop: `[1, 1, hard], [${skip}, 1, shake(4)]`,
  }[shape];
  const fn = `const bite = (speed, end = 1) =>\n  [[1, ${num(size - 2)}, shake(speed)],\n   ${question},\n   [${step}, 1, shake(3)],\n   [end, ${num(length - size - 1)}, shake(speed)]]`;
  const [one, two, three] = rand.shuffle([0, 1, 2]);
  const order = rand.pick([one, two, one, three], [one, two, three, one], [one, two, three, two]), speed = rand.pick(1, 2, 3, 4), high = rand.pick(4, 6, 8), pitch = rand.pick(2, 3, 5);
  const tilt = gesture(rand, kind), grain = rand.shuffle([0.35, 0.6, 0.9, 0.5, 0.8]).slice(0, rand.int(3, 5));
  return (i) => {
    const [a, b, c] = [[speed, step, 2], [high, 1, 3], [3, pitch, high], [2, skip, 6]][i % 4], [x, y, z, w] = i % 2 ? order.slice().reverse() : order;
    const split = size / length, border = dec(split / 2), back = dec((1 + split) / 2);
    return {
      fn: () => fn,
      rows: () => `  .play(bite(${a}, ${b}), bite(${c}))\n  .into(t => t < ${border} ? ${x} : t < 0.5 ? ${y}\n    : t < ${back} ? ${z} : ${w})`,
      tail: [`  .open(t => ${tilt})`, `  .grit([${grain.join(", ")}])`],
    };
  };
}

/** A single card puts the pairs of kicks before or after the crack. The other foot answers differently in the second bar. */
function feet(rand, pulse, meter) {
  const bar = 4 * meter, anchors = { lunge: [6, 11], knock: [2, 10], skip: [3, 7], drag: [10, bar - 2], late: [bar - 3, 6], three: [3, 6] }[pulse];
  const free = Array.from({ length: bar }, (_, i) => i).filter((x) => x >= 2 && x !== 8 && x !== 9);
  const shuffle = () => some(rand, free, rand.int(1, 3));
  return Array.from({ length: 6 }, (_, i) => {
    const kick = [...new Set([0, bar, ...(i % 2 ? shuffle() : anchors), ...shuffle().map((n) => n + bar)])].sort((a, b) => a - b);
    const hats = some(rand, [0, 2, 3, 4, 6, 7, 10, 11, 12, 14, 16, 18].filter((n) => n < bar), rand.int(4, 7)).sort((a, b) => a - b);
    const hit = rand.pick(hats), roll = rand.pick(2, 3, 3, 4, 6);
    return { hits: kick, kick: wrapped("  .kick([", kick.map(String), "])") + "\n  .snare([8])", hat: i % 2 ? `  .hat((n, bar) => bar % 2 && n === ${hit}\n    ? roll(${roll}) : n % ${rand.pick(2, 2, 3)} === 0)` : `  .hat([${hats.join(", ")}])` };
  });
}

// Never discard the clap and hats in a drop. Together with the snare they put the three in front of the jaw.
class Dub extends Held {
  render() {
    const text = super.render();
    if (!this.listening) return text;
    return text.replace(/^const (delay|hall) = .*\n/gm, "").replace(/\n\n/g, "\n").replace(/\n  \.level\(/g, ".level(");
  }
  spare() { return ["second", "lead"].map((id) => () => this.loses(id)); }
}

function write(rand, cards, words) {
  const his = hers();
  if (his) Object.assign(cards, { meter: 4, mode: his.mode, root: his.tone, kind: "open", ...(his.mouth && { lead: MOUTH() }) });
  const s = new Dub(rand, cards, words), { meter, mode, root, kit, mouth: [first, next, last], blows, open } = cards;
  for (const name of ["air", "pulse", "bite", "speed", "fast", "show", "now", "ear", "third", "beats", "parts", "mouth", "swing", "learn", "mock", "interrupt", "vote", "gear", "Wheel", "strike", "motor", "sweep", "chase", "clock", "timed", "wave", "rings", "steps", "drift"]) s.names.add(name);
  const bpm = his?.bpm ?? cards.pace + rand.int(-2, 2), key = `${root} ${mode}`, name = (id) => s.get(id)?.name ?? s.name(id === "second" ? "voice" : id);
  s.head = { bpm, key, meter, room: [dec(rand.between(1.3, 3.9)), dec(rand.between(0.32, 0.62))], echo: [rand.pick(1/2, 3/4, 3/8, 1/3, 3/2), dec(rand.between(0.32, 0.48))] };
  s.way = his?.way ?? rand.pick([1, 1, 3, 1], [1, 4, 3, 1], [1, 3, 7, 1], [1, 6, 5, 1], [1, 2, 1, 5]);
  const own = ["knock", "signal", "toll"].includes(cards.kind);
  const m = s.motif = motif(rand.fork("tune"), { name: s.name("motif"), way: s.way, meter, kinds: [own ? hook(cards.kind) : cards.kind], lengths: own ? [2] : [1, 2, 2] });
  const ask = m.calls.map((args) => ({ args })), half = ask.slice(0, ask.length / 2), replies = rand.pick(
    half.map((of) => ({ wrap: "slow", of })), ask.map((c) => raised(c, -2)), ask.slice().reverse(),
    half.flatMap((c) => [{ rest: m.bars * meter }, c]), ask.map((of) => ({ wrap: "turned", of })),
  );
  const lead = seated(s, cards.lead, ask, [key]), other = seated(s, cards.second, replies, [key]);
  s.seats = [lead, other];
  const sing = (id, part, calls, tail = []) => s.put({ id, name: name(id), ...part, calls, loud: 0.25, tail: [...(part.means ? [`  .means("${part.means}")`] : []), ...tail] });
  const tune = (calls = lead.calls, tail) => sing("lead", lead, calls, tail), answer = () => sing("second", other, other.calls);
  const turn = () => {
    const line = lead.calls.map((c) => c.wrap ? c.of : c), change = rand.pick(1, 3, 5, 8);
    const moved = line.map((c, i) => i === line.length - 1 ? { args: [change, ...(own ? [rand.pick(6, 7, 9, 10)] : [])] } : c);
    const fit = seated(s, cards.lead, moved, [key]);
    sing("lead", fit, fit.calls, [`  .echo(${rand.pick(-8, -10, -12)})`]);
  };
  const allOff = () => s.off("drums", "extra", "throat", "lead", "second");
  const beat = feet(rand.fork("feet"), cards.pulse, meter), speak = speech(rand.fork("jaw"), meter, cards.motion);
  const sweep = gesture(rand.fork("filter"), cards.motion);
  const filter = ["stair", "brake", "valley"].includes(cards.motion) ? [] : [`  .filter(t => 0.4 + 0.6 *\n    (${sweep}))`];
  const drums = (rows, tail = [], loud = 0.45) => s.put({ id: "drums", name: name("drums"), make: `drums("${kit}")`, rows: () => rows, tail, loud });
  const hat = (i, crack = true) => s.put({ id: "extra", name: name("extra"), make: 'drums("tight")', rows: () => beat[i % beat.length].hat, loud: 0.09, tail: crack ? ["  .clap([8]).level(1)"] : ["  .level(-5)"] });
  const stamp = (i) => { drums(beat[i % beat.length].kick); hat(i); };
  const jaw = (what, quiet = false) => {
    const level = { water: -1, radio: 0, horn: -1, hollow: -1, bark: -1, yoi: -1 }[first], high = his?.his.tonic < 4, make = `wobble("${first}", { ${high ? "octave: 2, " : ""}into: ["${next}", "${last}"] })`;
    const tail = [...what.tail];
    if (quiet || level !== undefined) tail.push(`  .level(${quiet ? -9 : level})`);
    s.put({ id: "throat", name: name("throat"), make, ...what, tail, octave: high ? 2 : 1, loud: quiet ? 0.22 : 1.1, lows: () => [1] });
  };
  const say = (act, bars) => s.say(act, bars);
  const lengths = {
    lunge: [[2, 4, 4], [4, 6, 8]], knock: [[2, 2, 4], [4, 8, 8]], skip: [[2, 3, 5], [5, 6, 7]],
    drag: [[3, 4, 6], [4, 7, 8]], late: [[3, 5, 5], [5, 5, 7]], three: [[2, 3, 6], [3, 6, 9]],
  }[cards.pulse];
  const span = () => rand.pick(lengths[0]), full = () => rand.pick(lengths[1]);
  const starts = rand.pick(0, 1, 2, 3);
  s.heat = 0.65;
  if (open === "slow") s.head.bpm = Math.round(bpm * 0.75);
  if (open === "stranger" || open === "duet") answer();
  if (open === "foot") drums("  .kick([0, 10])", ["  .level(-5)"], 0.2);
  if (open === "rim") hat(0, false);
  if (open === "distant") jaw(speak(0), true);
  if (open === "mirror") tune(lead.calls.map((of) => ({ wrap: "turned", of })));
  else if (!["stranger", "foot"].includes(open)) tune();
  say("open", full());
  s.head.bpm = bpm;
  if (!s.playing("lead") || open === "mirror") tune(); else if (!s.playing("second")) answer(); else turn();
  say("join", span());
  if (!s.playing("second")) { answer(); say("join", span()); }
  if (open !== "distant" || rand.chance(0.6)) {
    s.heat = 0.76; s.off("second"); hat(starts, false);
    if (rand.chance(0.66)) jaw(speak(1), true); else drums(beat[starts].kick, ["  .level(-4)"], 0.3);
    say("beat", full());
  }
  if (rand.chance(0.5)) { turn(); say("turn", span()); }

  function rise(kind) {
    allOff(); s.heat = 0.54;
    if (kind === "voice") answer();
    else if (kind === "empty") tune(lead.calls.slice(0, 1));
    else if (kind === "wind") tune(lead.calls, filter);
    else {
      const hit = kind === "tap" ? "[0, 8]" : kind === "stairs" ? "(n, bar) => n % (bar ? 2 : 4) === 0" : `n => n < 12 ? !(n % 2) : roll(${rand.pick(2, 3, 4)})`;
      drums(`  .snare(${hit})`, ["  .level(-9)"], 0.13);
      if (rand.chance(0.5)) tune(lead.calls.slice(-1), filter);
    }
    say("rise", kind === "roll" ? rand.pick(1, 2) : rand.pick(2, 3, 4));
    allOff(); s.heat = 0.32; s.hush = meter - 1; say("hole", 1);
  }
  function fall(kind) {
    allOff(); s.heat = 0.79;
    if (kind === "waltz") s.head.meter = 3;
    if (kind === "slow") s.head.bpm = Math.round(bpm * 0.7);
    if (kind === "other" || kind === "echo") answer();
    else tune(kind === "bare" ? lead.calls.slice(-1) : lead.calls);
    if (kind === "unwind") hat(0, false);
    say("fall", full());
    s.head.meter = meter; s.head.bpm = bpm;
    if (s.commits.filter((c) => c.what === "turn").length < 2 && (kind === "echo" || rand.chance(0.45))) { turn(); say("turn", span()); }
    if (rand.chance(0.45)) { s.heat = 0.7; jaw(speak(0), true); hat(1, false); say("beat", span()); }
  }
  const holding = cards.order === "first" ? 0 : cards.order === "last" ? blows - 1 : Math.floor(blows / 2);
  const changes = rand.shuffle(["other", "hands", "ask", "hook"]);
  const rises = [cards.rise, ...rand.shuffle(packs.rise.filter((r) => r !== cards.rise))], falls = [cards.fall, ...rand.shuffle(packs.fall.filter((f) => f !== cards.fall))];
  const target = rand.between(130, 175);
  for (let k = 0; k < blows; k++) {
    rise(rises[k]);
    const taking = k === holding, i = (starts + k) % 4, firstKick = rand.int(0, 5);
    stamp(firstKick); s.heat = k === blows - 1 ? 1 : 0.92;
    if (taking) {
      // The ring turns in odd runs. The clocks have to meet every two bars.
      const spans = cards.family === "mill" ? rand.pick([3, 7, 5, 3], [5, 5, 5, 5], [4, 5, 7, 5], [3, 5, 6, 3])
        : cards.family === "tide" ? rand.pick([4, 4, 8, 4], [6, 4, 6, 4], [4, 8, 4, 8], [8, 4, 6, 4])
        : rand.pick([4, 4, 4, 4], [7, 4, 6, 4], [4, 6, 4, 4], [5, 3, 8, 5], [3, 6, 6, 3]);
      for (const id of ["lead", "second"]) s.get(id).is = "gone";
      const live = cards.family === "throats" ? listeners(s, rand.fork("pair"), spans, lead, other, gesture(rand.fork("swing"), cards.motion))
        : cards.family === "mill" ? mill(s, rand.fork("mill"), spans, sweep)
        : tide(s, rand.fork("tide"), spans, lead, breath(rand.fork("breath"), cards.motion));
      if (s.machine) for (const id of ["drums", "extra"]) s.get(id).is = "gone";
      s.listening = true;
      for (const [j, act] of ["blow", "breath", "carry", "carry"].entries()) {
        const part = live(j);
        if (!s.machine) {
          const kick = j === 1 ? [0] : beat[(firstKick + j) % beat.length].hits;
          drums(`  .kick([${kick.join(", ")}]).snare([8])`);
          const hats = beat[2 * j % beat.length].hat;
          s.put({ id: "extra", rows: () => part.hats ?? `${hats}.clap([8])`, tail: [] });
        }
        jaw(part);
        s.say(act, spans[j], { drop: j === 0 });
      }
      s.listening = false;
      s.get("throat").is = "gone";
      if (k === blows - 1 || rand.chance(0.5)) { jaw(speak(i)); stamp(firstKick + 3); say("answer", full()); }
    } else {
      jaw(speak(i)); if (rand.chance(0.3)) tune();
      s.say("blow", full(), { drop: true });
      const moves = changes.splice(0, blows === 3 ? 2 : 4);
      if (s.time > target - 38) moves.length = 2;
      for (const move of moves) {
        if (move === "ask") { jaw(speak(i + 1)); say("answer", full()); }
        if (move === "hands") { stamp(firstKick + 1); say("press", span()); }
        if (move === "other") { s.off("lead"); answer(); jaw(speak(i + 2)); say("answer", span()); }
        if (move === "hook") { s.off("second"); turn(); say("turn", full()); }
      }
    }
    if (k < blows - 1) fall(falls[k]);
  }
  allOff(); s.heat = cards.ends === "feet" ? 0.48 : 0.78;
  if (cards.ends === "feet") stamp(0);
  else if (cards.ends === "reply") answer();
  else if (cards.ends === "cut") { jaw(speak(2), true); s.hush = meter - 1; }
  else tune();
  say("fall", cards.ends === "cut" ? 1 : span());
  allOff(); s.heat = 0.72;
  if (cards.ends === "slow") s.head.bpm = Math.round(bpm * 0.63);
  if (cards.ends === "toll") tune([lead.calls[0], { rest: 3 * meter }]);
  else if (cards.ends === "wait") answer();
  else tune(lead.calls.slice(-1), filter);
  if (cards.ends === "typed") s.typing("lead", 2); else say("last", 4);
  s.stays(["join", "answer", "turn", "beat", "open", "fall", "press"], 122);
  return s;
}

function judge(s) {
  const fault = unfit(s, { seats: s.seats, seconds: [111, 207], commits: [16, 32] });
  if (fault) return fault;
  const changes = new Set(s.commits.map((c) => c.what)).size;
  return { y: 0.66 * s.motif.y + 0.2 * (1 - Math.abs(s.time - 150) / 120) + 0.14 * changes / Object.keys(plain).length };
}

export default endless({
  genre: "dubstep", packs, write, judge, plain, named,
  prove: (s) => s.tide && adrift(s) ? "the clocks miss" : s.machine && stalled(s) ? "the wheel stands still" : s.duet && exchange(s) < 0.8 ? "a reply too soon at rest" : null,
  counts: { family: 4, motor: 1, relation: 2, lead: 3, mouth: 4, motion: 4, kit: 1, mode: 1, root: 1, kind: 2, second: 1.5, open: 2, fall: 1, rise: 0.5, pulse: 1.5, ends: 1, order: 1, pace: 0.5 },
  redraw: [[10, ["open", "rise", "fall", "ends", "order", "blows"]], [24, ["kind", "lead", "second", "root", "meter", "pace", "mode"]]],
});
