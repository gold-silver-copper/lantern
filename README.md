# Muzyka

A song is a JavaScript file, and a ghost edits it while it plays. Every change you hear is a commit you see. Every sound is worked out as it is
needed. The only recording is one you bring. There is nothing to install and nothing is built.

    node serve.js             # http://localhost:8080
    node serve.js 8443 --lan  # for a telephone: https, with a certificate of its own

Five genres, a file each in `songs/`: trap, witch house, dubstep, black metal, breakcore; and `technical`, six songs in which an algorithm is the song. `#trap/3` is the third song of trap. Some
are written by hand, and they have the first numbers; past those every number is a song of its own, and there is no last. Its program, its commits and what
they say are written when it is asked for (`ghost/endless/`), and the same number is the same song for ever. `next` draws one that you have not heard.

**Take the keyboard.** Click into the code, or press `e`: the ghost lifts his hands and waits. What you type is heard from the next bar. A slip is told
in one line and the music goes on. `git commit -m` is yours too (Ctrl+Enter). Escape gives the file back, and he goes on where he was. While yours is heard it
stands in the address: whoever you send that to hears it. Space plays,
the arrows go from commit to commit, `n` is another song, and the browser's way back leads to the one before.

## Bring a song

Drop a WAV or MP3, or use **+ remix**. Drop several to get a track selector. Choose a genre and press play. `next` is a different take of the same track.
Choose another genre to bring the record there. Go to a commit, seek by bar, edit as usual or save a stereo WAV of the current program. **Eject** goes back to the songs without end.
Your files and edits stay in the tab. A remix is not shared in the address.

`ear/` reads the first eight minutes and listens for the beat, downbeat, meter, key, chords, bass, tune and recurring phrases. Only then is a band chosen.
After you supply a file a worker asks for the local SCNet model and ONNX Runtime (`models/`, `vendor/ort/`, both MIT). Without WebGPU it uses the CPU.
Skip separation, or take the net away altogether, and the ear estimates the lead and drums instead. Less certain passages keep more of the original mix.

    const song = record(32, 16, 2)       // from beat 32, for 16 beats at double time
    const singer = song.tape(0.6, 0.8)   // how much voice, how much of the drums to remove
      .play(song.whole())
    const shadow = bell("dark").play(song.voice.tune)

`song.voice` and `song.hook` answer `at`, `speaks` and `since` like other players. `song.chords` is a root per bar; `song.root(t)` asks again at beat `t`.
`song.cut(t, beats, semitones, backwards)` gives one note for the needle, so you can turn a single syllable around. Times inside a passage are in the band's beats.

`remix.js` exports `remix({ l, r }, { parts, genre, seed })`. Both channels are Float32 at 48 kHz. `parts` is null or `{ voice, drums }`, each another pair of channels.
The result contains `l`, `r`, `notes` and the `program` with its commit texts. `node test/ear.js all duet 1 mp3` measures a synthetic singer in five bands and writes MP3s to `out/` with ffmpeg.
`node test/ear-page.js` and `node test/ear-page.js net` take a file to Firefox and save a WAV, without and with the model.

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
    node test/app.js trap 1 8        # songs played to their end: how loud each commit is
    npm run test:browser             # the page in a Firefox without a window
    npm run like bowed               # how near an instrument is to recordings of real ones
    npm run bench                    # work for each second of music, in Node
    npm run render trap 3            # out/trap-3.wav
    node test/preview.js             # the picture beside a link, into out/preview.png
