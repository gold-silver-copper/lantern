# lantern

Breakcore, dubstep, deep dubstep, breakstep, trap, thall, black metal, dungeon synth, baroque,
Breakcore, dubstep, riddim, breakstep, trap, thall, black metal, dungeon synth, baroque,
witch house, witchstep and witchbreak, written in JavaScript and played by it.
Every sound is worked out as it is needed: there is no recording in any song. A song is
a file of ordinary JavaScript; change its text while it plays and you hear it
from the next bar. There is nothing to install and nothing is built.

    node serve.js             # http://localhost:8080
    node serve.js 8443 --lan  # for a telephone: https, with a certificate of its own

Every file in `songs/` is a genre: it writes a song for every number, in one of four or five kinds.
`sounds`, the last in the menu, is no music: it has every sound there is, one at a time and by its name. Press a name to hear it again.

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

## Writing

    const theme = notes`5:3 4:1 | 3:2 1:2`;        // degrees and beats; bars are checked
    const way   = chords`i VI | iv v7`;            // the bar shared among its chords
    const beat  = hits({ kick: "x---x---" });      // a sixteenth a character
    const chug  = riff("0--.xx.0-.x.3---");  // frets of the lowest string; x is muted
    const loop  = tape(beat, "break");             // the beat as a recording, to be cut
    const sung  = tape(theme, choir(), { over: way }); // so can any player's line be; `deck()` plays it
    const copy  = tape(cut(sung, "ab c<_"), deck(), { worn: 0.8 }); // and what it plays can be taped again
    const cuts  = cut(loop, "ab cd a2b g8/_");     // an eighth a letter

    theme.mirror(3).late(1 / 2)                    // edits give new phrases
    join(loop.slices(8).map((cut, i) => (i % 3 ? cut : cut.reverse())))

    song({ ..., desk: { hall: room({ seconds: 5 }), dub: echo({ beats: 3 / 4, again: 0.6, into: "hall" }) },
      players: { tune: cello({ hall: -9, dub: -20 }) } }, ...)                      // rooms and echoes of its own
    yield { ..., move: { tune: { level: [-12, 0], dub: [-40, -6] }, dub: { again: [0.4, 1.1] } } }  // faders that move

A song names its players and yields its sections; a phrase goes round until its
section is over. `hits`, `notes` and the rest are described in
`music/phrase.js`, what writes riffs, hats and 808s in
`music/compose.js`, the desk in `music/desk.js`, the players in `players/`. A player of your own is
`player(({ rate, bpm }) => ({ note(event), run(L, R, from, to) }), strip)`.

## How it plays

    page ── sandboxed frame ── a worker for each version ──(its own port)── worklet

- A song runs in a frame without an origin that may not use the network, and in
  it in a worker that can be ended. What it sends out is checked.
- The worker renders six seconds ahead and sends them straight to the sound
  card's thread, so a page that is stuck does not stop the music.
- An edit is a new worker. It takes over on a bar once it has sound in hand; one
  that fails or never answers is ended, and the version before goes on.
- What is heard, what is saved as WAV and what the tests measure come out of one
  `Renderer`.

The same number is the same score everywhere. The samples are the same within
one browser; `Math.sin` and its kin may differ between two.

## What one sees

On the left the section that is heard, written out as code: who plays, and the
lines they play, whatever wrote them. Each character lights in its player's
colour as it is played. What is struck hard throws a few sparks, a wobble's
light opens and shuts as its filter does, and under what is held runs the sound
of whoever holds it. On the right are its texts, to be changed. `This song` is the
song of that number, written out as a file of its own: who plays, every line,
every section. `The genre` is the program that writes them all. Between them, where a
genre has them, stand `Its rules`: what may become of a line, `x → then(x, turn(x))`,
and how it went; a rule changed or taken away writes the song anew. In some genres two
songs can have a child: keep one, go to another and breed them. `#trap/7x31` begins with
the tune of 7 and the beat of 31, goes by the rules of both, and has one of its own. What plays is
the text that is shown, and `music/written.js` writes it: each piece of notation
is read again as it is written, and has to give back the very events.

## Checking

    npm test              # what has to be true of every song and player
    node test/written.js 1-100 trap  # songs written out as text are the same songs
    npm run like bowed    # how near an instrument is to recordings of real ones
    npm run test:browser  # in a Firefox without a window
    npm run bench         # work for each second of music, in Node
    npm run render trap 3 # out/trap-3.wav
    node test/preview.js             # the picture beside a link, drawn anew into out/preview.png
    node test/measure.js A.wav B.flac   # two mixes in numbers, side by side

`bench.html` measures the device it is opened on.
