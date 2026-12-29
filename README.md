# lantern

Breakcore, dubstep, trap and thall, written in JavaScript and played by it. A song is
a file of ordinary JavaScript; change its text while it plays and you hear it
from the next bar. There is nothing to install and nothing is built.

    node serve.js             # http://localhost:8080
    node serve.js 8443 --lan  # for a telephone: https, with a certificate of its own

`songs/salt-lantern.js` is the shortest whole song. `songs/breakcore.js`,
`songs/dubstep.js`, `songs/trap.js` and `songs/thall.js` each write a song for
every number, in one of four kinds.

## Writing

    const theme = notes`5:3 4:1 | 3:2 1:2`;        // degrees and beats; bars are checked
    const way   = chords`i VI | iv v7`;            // the bar shared among its chords
    const beat  = hits({ kick: "x---x---" });      // a sixteenth a character
    const chug  = riff("0--.xx.0-.x.3---");  // frets of the lowest string; x is muted
    const loop  = tape(beat, "break");             // the beat as a recording, to be cut

    theme.mirror(3).late(1 / 2)                    // edits give new phrases
    join(loop.slices(8).map((cut, i) => (i % 3 ? cut : cut.reverse())))

A song names its players and yields its sections; a phrase goes round until its
section is over. `hits`, `notes` and the rest are described in
`music/phrase.js`, what writes tunes, riffs, hats and 808s in
`music/compose.js`, the players in `players/`. A player of your own is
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

Each genre has a scene (`studio/scenes.js`) drawn from what is heard and nothing
else. With its sound a worker sends the page each player's own wave, its pitch
and how far its mouth is open, before they are heard.

- Breakcore: the break is a ring of tape, and every cut a chord across it.
- Dubstep: mouths, open as far as the wobble's filter, its sound inside them.
- Trap: a road at night that turns as the 808 slides; a gate at every clap.
- Thall: eight strings, and which of them shakes, from which fret.

Under it stand the lines of the song that sound just now, each character lit as
it is played, and the same in the song's own text.

## Checking

    npm test              # what has to be true of every song and player
    npm run test:browser  # in a Firefox without a window
    npm run bench         # work for each second of music, in Node
    npm run render trap 3 # out/trap-3.wav
    node test/measure.js A.wav B.flac   # two mixes in numbers, side by side

`bench.html` measures the device it is opened on.
