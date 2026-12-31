# lantern

Endless songs, written in JavaScript and played by it, while you listen. Every sound is worked out as it is
needed: there is no recording in any song. There is nothing to install and nothing is built.

    node serve.js             # http://localhost:8080
    node serve.js 8443 --lan  # for a telephone: https, with a certificate of its own

Nine kinds of music, a file each in `songs/`: undertow, black metal, ember court, breakcore, witch house, trap, thall,
rain engine and vigil. Each writes a song for every number, and for the mood one sets: darker, longer, wilder. The address
says all of it: `#undertow/5~d80l20w50` is song 5, dark and short. `sounds`, the last in the menu, is no music: it has
every sound there is, one at a time and by its name.

## The page

A song lies there whole, as a landscape: as high as it is pitched, as long as it lasts, what breathes as wide as its
breath, and what has been heard is lit. Click anywhere to go there; the marks below are its signposts. Space plays,
`n` is another song, the arrows go eight bars, `c` opens the text.

`This song` is the song of that number written out as a file of its own: change it and you hear it from the next
bar. `What writes it` is the program behind all of them. What sounds is lit where it is written.

## Writing

A song is a few long arcs over one another. Nobody waits for a scene to begin:

    const way = chords`i VI | iv v7`;                    // the bar shared among its chords
    const tune = notes`5:3 4:1 | 3:2 1:2`;               // degrees and beats; bars are checked
    const feet = hits({ kick: "x---x---" });             // a sixteenth a character

    export default (rand, mood) => song({ title: "tide", bpm: rand.int(80, 96), key: "d dorian",
      players: { low: wobble("deep"), tune: cello({ hall: -9 }), feet: drums("dub") },
      desk: { hall: room({ seconds: shade(mood.dark, 2, 6) }) },          // rooms and echoes of its own
    }, () => sail({
      bars: 97, over: way, heat: [[0, 0.2], [40, 0.9], [97, 0.3]],
      lanes: {                                                            // from a bar to a bar, or between two
        low: arc(0, 97, (beats) => notes(`1:${beats}`).curve({ rate: [1 / 8, 4, 1 / 8], open: [-0.8, 0.6, -0.8] })),
        tune: [arc(9.5, 41, tune), arc(52, 90, tune.mirror(3))], feet: arc(21, 88, feet),
      },
      moves: { tune: { hall: [[0, -20], [60, -6]] } }, sweeps: { low: [[0, 0.2], [70, 1]] },
      marks: [[0, "far off"], [40, "it is here"], [88, "and gone"]],
    }));

A line goes round until its arc is over; edits give new lines (`tune.up(2).late(1 / 2).fast(2)`). `riff` writes the
frets of the lowest string; any player's line can be a `tape`, and `cut(tape, "ab cd a2b g8/_")` cuts it, an eighth a
letter. Arcs are in `music/arc.js`, notation and curves in `music/phrase.js`, keys and tunings (quarter tones,
meantone) in `music/song.js`, the desk in `music/desk.js`. `songs/undertow.js` is a good one to read. A player of your own is
`player(({ rate, bpm }) => ({ note(event), run(L, R, from, to) }), strip)`.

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

- A song runs in a frame without an origin that may not use the network, and in
  it in a worker that can be ended. What it sends out is checked.
- The worker renders six seconds ahead and sends them straight to the sound
  card's thread, so a page that is stuck does not stop the music.
- An edit or another mood is a new worker. It takes over on a bar once it has sound in hand; one
  that fails or never answers is ended, and the version before goes on.
- What is heard, what is saved as WAV and what the tests measure come out of one
  `Renderer`.

The same number and mood are the same score everywhere. The samples are the same within
one browser; `Math.sin` and its kin may differ between two.

## Checking

    npm test                         # what has to be true of every song and player
    node test/whole.js trap 1 36 d0l0w0  # songs played to their end, here at one end of their moods
    node test/written.js 1-36 trap   # songs written out as text are the same songs
    npm run like bowed               # how near an instrument is to recordings of real ones
    npm run test:browser             # the page in a Firefox without a window
    npm run bench                    # work for each second of music, in Node
    npm run render trap 3            # out/trap-3.wav
    node test/preview.js             # the picture beside a link, drawn anew into out/preview.png

`bench.html` measures the device it is opened on.
