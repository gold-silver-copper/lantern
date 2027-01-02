# Muzyka

A song is a JavaScript file, and a ghost edits it while it plays. Every change you hear is a commit you see. Every sound is worked out as it is
needed: there is no recording in it. There is nothing to install and nothing is built.

    node serve.js             # http://localhost:8080
    node serve.js 8443 --lan  # for a telephone: https, with a certificate of its own

Five genres, a file each in `songs/`: trap, witch house, dubstep, black metal, breakcore; and `technical`, six songs in which an algorithm is the song. `#trap/3` is the third song of trap. Some
are written by hand, and they have the first numbers; past those every number is a song of its own, and there is no last. Its program, its commits and what
they say are written when it is asked for (`ghost/endless/`), and the same number is the same song for ever. `next` draws one that you have not heard.

**Take the keyboard.** Click into the code, or press `e`: the ghost lifts his hands and waits. What you type is heard from the next bar. A slip is told
in one line and the music goes on. `git commit -m` is yours too (Ctrl+Enter). Escape gives the file back, and he goes on where he was. While yours is heard it
stands in the address: whoever you send that to hears it. Space plays,
the arrows go from commit to commit, `n` is another song, and the browser's way back leads to the one before.

## Your own song

Drop an MP3 or a WAV on the page, or press `o`: it is taken apart, listened to, and remixed in the genre you are in. `next` is another remix of it, another genre takes it along, `s`
saves a WAV. It never leaves your device. The remix is a program like any other, and who leads in your song is a player in it:

    const part = song.hook(0, 4)                 // four bars of the hook
    const lead = song.voice.play(part)
    const him = sub808().play(knows())           // who lives hears it: lead.at(), lead.speaks()

`song.voice`, `bed`, `band`, `drums`, `groove` and `all` are parts of it; `song.hook`, `verse`, `other`, `aloud` (where there is most singing), `height` (where it is loudest), `quiet`, `start`, `end` and `song.bar(33)` places; `song.way(part)` are its chords and `song.words(part)`
the eighths on which a word begins. At a tempo of its own, times `2 ** (semitones / 12)`, the tape runs as it was played, only faster, and its key goes along.
On very fast drum music whose pace drifts, the remix can follow the off-beat or begin its bars one beat late.
It plays at once, with the lead guessed at. Finished stretches of voice and drums enter on four-bar section lines, with the same clock, places and desk and without replacing your edits. Saving waits for all stems. While they arrive or if separation fails, press `save as heard now` for the take already playing. `next` and a change of genre use everything heard by then.

SCNet (Tong and others, MIT) runs on the device in ONNX Runtime Web (MIT). Only after a drop is its model fetched: WebGPU first (38 MB), CPU (23 MB) if the chip is not available or gives an invalid result. Open `?check` to time the selected path on 40 seconds of generated sound.

Her voice is an instrument too: `words({ octave: 4 }).play(hook())` plays each note with the syllable of hers that is most like it. Every second remix is written by the songs without end themselves (`ghost/guest/endless.js`, `ghost/endless/his.js`): they are
dealt her tune, her chords, her key and a tempo of hers, so the 808 that guesses guesses her next note, and the tune that sorts itself is her hook.

## A song

What is on the screen is what runs:

    const bpm = 142
    const key = "f minor"

    const ask = (end = 3) =>
      [[5, 3/2], [6, 1/2], [5, 1], [end, 1]]     // [degree of the key, beats]

    const hook = bell("dark")
      .play(ask(), ask(8))                       // one after another, round and round
      .filter(t => 0.5 + t / 2)                  // t from 0 to 1 for as long as it stands there

    const beat = drums("tight")
      .kick([0, 10])
      .hat((n, bar) => n % 2 === 0)              // n the sixteenth: true, false, or how hard

A program in `songs/` is its first text and its commits, each a piece of text for another:

    { bars: 4, why: "she was not asking", change: [["ask(8)", "ask(10)"]] }

Who plays a generator lives. He remembers, goes on through every change, finds whatever the program says by then, and hears the others as they play:

    function* follow() {
      let was = 1
      for (;;) {
        was = her.at() ?? was                    // what she has just now
        yield [was - 2, her.speaks() ? 1/2 : 1]
      }
    }
    const him = cello().play(follow())

A line that a commit leaves alone goes on through it. The kit is in `ghost/kit.js`: every player by its name, `chord up slice roll rest hush room echo timed show now`, and
what may stand behind a note's beats: `hard slide mute sharp flat bend shake soft say pick`. All else is JavaScript.

## The players

| | |
|---|---|
| Bowed | violin, viola, cello, contrabass, erhu; `strings` is a section |
| Blown | flute, clarinet, oboe, bassoon, recorder, shakuhachi, ney, bansuri, gaida; horn, trumpet, trombone, tuba |
| Plucked | harp, nylon and steel guitar, lute, oud, koto, kora, kanun, tambura, sitar, tanpura |
| Electric | `guitar` (thall, wall, black, doom, crunch, hollow, fuzz, chug, cold, ember, lead), bass, clean |
| Keys | piano, harpsichord, clavinet, epiano, organ, tonewheels, accordion, bandoneon |
| Struck | marimba, vibraphone, glockenspiel, xylophone, balafon, musicbox, steelpan, tubular, churchbell, bowl, gong, tamtam, saron, bonang, kempul |
| Sung | singer, choir, monks, witch, scream, shout, voice, talkbox, theremin, saw |
| Drums | twenty kits: break, studio, metal, blast, heavy, tight-heavy, dub, steel, room, hall, cellar, wood, press, machine, tight, dusty, wide, gabber, march, hand |
| Tapes | `deck`, which plays the cuts of any `tape(line, player)` |
| Built by nobody | `strange`: a bow or breath on a piano's strings, breath on a bell, a plucked string in a throat |
| Synths | sub808, wobble, reese, acid, supersaw, haze, stab, siren, drone, lead, pad, bell, pluck, sweeps |

Those that stand for a real instrument are measured against recordings of real
ones where free ones are to be had (`npm run like bowed`). The recordings are
only measured: they are not in this repository. Where there are none, a comment
in the player's file says what its numbers rest on.

## How it plays

    page ── sandboxed frame ── a worker for each version ──(its own port)── worklet

- A program runs in a frame without an origin that may not use the network, and in it in a worker that can be ended. What it sends out is checked. The page
  itself runs nothing of it: it only shows the text.
- Before a text is run a tokenizer puts marks into it (`ghost/tokens.js`): so the page knows which note, which call and which input one hears just now. They
  change nothing of what is computed, and a text that cannot be marked is run without.
- The worker renders six seconds ahead and sends them straight to the sound card's thread, so a page that is stuck does not stop the music.
- An edit is a new worker. It takes over on a bar once it has sound in hand; one that fails or never answers is ended, and the version before goes on.

The same number is the same score everywhere. The samples are the same within one browser; `Math.sin` and its kin may differ between two.

## Checking

    npm test                         # what has to be true of every program and player
    node test/endless.js trap 500    # songs without end: whether all can be played, and how alike they are
    node test/use.js trap            # what of JavaScript the songs stand on
    node test/wake.js trap           # whether every player can do what he is asked for, without a sound
    node test/trap.js now 5 12       # endless songs of trap as files, and how long the 808 sounds in their blows
    node test/app.js trap 1 8        # songs played to their end: how loud each commit is
    npm run test:browser             # the page in a Firefox without a window
    npm run like bowed               # how near an instrument is to recordings of real ones
    npm run bench                    # work for each second of music, in Node
    npm run render trap 3            # out/trap-3.wav
    node test/preview.js             # the picture beside a link, into out/preview.png
