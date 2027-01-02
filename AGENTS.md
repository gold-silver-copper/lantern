# Working on Muzyka

Songs are JavaScript, played by JavaScript. **Every sound is mathematics**: no
recording is ever in this repository or in a song. The one that is heard is that which a visitor drops, on his own device. Recordings are only measured
against (`test/like.js`; they are fetched into `refs/`, which is ignored).
The page's letters and buttons come from https://mogy.la/mogy.css, which lies in the
repository of mogy.la; `style.css` gives them the colours of the song.
No other runtime dependency but the net for a visitor's own song (`vendor/ort`), no build step, no framework, no WASM of ours.

## How it hangs together

- `songs/` the programs: a file a genre, which says their order; a long one has a file of its own in `songs/GENRE/`. `ghost/` what runs them and shows them: `kit.js` what a program finds, `song.js` from commits to a song,
  `tokens.js` marks and colours, `commits.js` from changes to texts, `timeline.js` the visitor's hand, `link.js` what he sends, `paper.js` the drawing, `app.js` the page.
- A program's names stand in one world (`WORLD` in `ghost/kit.js`) that each text of a song writes anew; players who are generators go on over the texts (`live`), all others are rounds that begin anew at a drop.
- `songs/technical/` six songs in which the algorithm is the song, each with its own desk and look; `songs/technical.js` is their order. `#etude/1` has no tab.
- `ghost/endless/` who writes songs without end: `endless.js` deals, tries and chooses, `held.js` is a song as he holds it, `stories.js` what the commits say; `pair.js` plays two who live out silently and tells in numbers what became of them,
  `clocks.js` has riffs over the bar line and tempos that turn, `machines.js` automata and whether one is dead or noise; and for each genre `GENRE.js`, how it is made, `GENRE-threads.js`, what it tells, and where it has several kinds of song a file for some of them. Nothing that is heard is run there. A number is one song for ever, for its address is sent about: what changes the songs of
  a genre on purpose writes its marks anew (`npm run marks`, or `npm run marks -- GENRE`; they stand in `test/laws/marks.json`).
- `ear/` what is known of a song somebody drops: `listen.js` beat and key, `places.js` chords, words and hook, `tune.js` what she sings, `parts.js` the net, `split.js` where there is none; `guest.js` all of it in order. `ghost/guest/` writes remixes round her (`plan.js` how one goes, `genres.js` what
  each genre does with her), `players/guest.js` is the tape she is on, `engine/guest.js` who plays it: he has the song and never sees a text, and the frame where texts run never has the song. `ghost/yours.js` is the page's side, and `remix.js` the same without a page.
- `music/` phrases, songs, the desk. `players/` instruments. `engine/` renderer, worker, worklet. `studio/` the sandbox and the page's side of the sound.
- The renderer works on blocks of 128 frames at 48 kHz, in a worker, seconds
  ahead of what is heard. A block may take long now and then; the mean may not.

## A player

    export const flute = ({ breath = 0.3, ...strip } = {}) => player(({ rate, bpm }) => ({
      seen,                       // optional { pitch, mouth }: what a page may show
      ready(events) {},           // optional: all its events, before the first
      note(event) {},             // now
      resume(event, elapsed) {},  // optional: a tape's, so many frames in
      run(L, R, from, to) {},     // adds to both
    }), { octave: 5, level: -5, trim: 3, room: -14, ...strip });

An event: `f` and `n` (its frame and frames), `midi` (may be fractional),
`vel` 0..1, `heat` 0..1 (how hot the section is), and maybe `hard`, `slide` (it
goes on to the next note without a new attack), `bend` (semitones by its end),
`mute`, `tone` (a word: how it is played, `@pizz` in notation), `wob`, `hit`.
One that is held over a border (`through` in `music/phrase.js`) says `through`, and `heats` where the heat changes
(`warmth` gives it by the frame); one that is entered in its middle has `began` and `whole`, the event as it was.
`level` means the same for all: `trim` makes it so (`node test/level.js NAME`
gives -17 within 1.5). `duck` is how far a strip gives way to the drums, all of it by
a number, or only its lows to one drum: `{ by: "kick", under: 120, much: 0.6 }`. `Poly` in `players/dsp.js` gives each note a voice.

What makes one good:
1. It is a model of what happens in the real thing, not a spectrum painted on.
   Say in a comment what each part is. A number comes from physics, from a
   measurement or from fitting to one, and says which.
2. `node test/like.js FAMILY` puts it within 1.5 of the distance between two
   real ones (different instruments of the kind, not two takes of one), across
   its range and from soft to hard. Where no recording is to be had, published
   measurements are the yardstick, named in the comment.
3. It is played, not triggered: harder is brighter and speaks sooner; no two
   notes are the same (from their own seed, never `Math.random`); a legato note
   is no new attack; vibrato comes late and is uneven; it lets go as it should.
4. In tune within 6 cents over its range. No click, no NaN, silent when done.
5. Cheap: a sounding voice at most 8 ms of work a second on this machine's fast
   cores, a full chord or section at most 50. Reuse `players/dsp.js`; no
   allocation in `run`.

Its laws are in `test/laws/FAMILY.test.js`: invariants, never frozen output.

## A song

A program is JavaScript and nothing else, run as it stands: no notation in strings, no parser that decides what is heard. Its form is in README.md, its
models are `voicemail` in `songs/trap.js` and `paper cuts` in `songs/breakcore/paper-cuts.js`.

- 15 to 30 commits, which tell a small story in a human voice, dry and short. Each is heard. Rows have 54 letters at most.
- Motifs are functions whose inputs mean something one hears; several players share them, and most commits turn an input or a body.
- A hook one can sing, a form of its own, and no two alike in tempo, key, kit and lead.
- The loudest at -9 to -8.5 LUFS, verses 2 to 3 dB under it, before a drop -15 or less and a hole. One bass, not under 41 Hz. Nobody sings over midi 86.
- It stands on two powers of the language that need each other: who lives and is heard, a clock of its own, a thing that calls itself, a machine, a class, bits (`test/use.js` counts them, `test/laws/deep.test.js` is the law; `technical` is left out of it).

The laws ask what can be asked (`test/laws/programs.test.js`). Whether it is good is asked by ears. Nothing on the page is explained: at most one hint.

## Style

Two spaces, double quotes, semicolons, long lines are fine. Comments are short
plain sentences on why. Names are what a musician would say. Delete what is no
longer used; no compatibility layers. Commit as the configured git user, with
no AI credits or trailers.

Nothing that computes runs on anybody's desk: no renders, fits, measurements,
benchmarks or tests, by the owner's order. Locally: read, write, `node --check`.
Everything else is a job of the Lab (`.github/workflows/lab.yml`), several to a
batch, on your own branch; its output is in the log and in out/ as an artifact.
CI (`.github/workflows/ci.yml`) runs the laws, a Firefox and a telephone's screen on every pull request.
