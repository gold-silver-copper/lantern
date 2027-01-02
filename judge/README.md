# The judge

One app is to remix anybody's song in five genres. Five made one; here they are measured alike. Nobody's own code is used to measure it, and nobody is helped.

    node judge/genre.js 8                                  # our own songs of each genre, measured: judge/genres.json
    node judge/over.js LANTERN trap; node judge/over.js told out   # the same with a guest over them: judge/genres-over.json
    node judge/faults.js LANTERN pop three                 # is the judge to be trusted? faults are planted, and each has to be seen
    node judge/run.js ENTRY LANTERN AMENABLE SONG 2        # one app, one song, every genre, two seeds: out/judge
    node judge/table.js out                                # all of it as a table
    node judge/report.js out                               # the tables of REPORT.md, with both seeds
    node judge/odds.js heavy --of witch-house FILE.mp3 ... # one recording or more with a song in it (`other`: one of nobody here): which genre it is heard as, and what speaks for that one
    node judge/serve.js                                    # the blind hearing, with one's own files, on this machine alone

Songs (`songs.js`): eight of an older Lantern, rendered from their scores, so that every beat, the key, who sings and the hook are known. `ear.js` first finds which second of her song is heard in each second of a remix, and
how fast and how high (`traced`); what is not more like her than another song ever is does not count. Then:

| | how |
|---|---|
| on her beat | her true beats are carried over by that; what begins in the remix and not in her has to fall on her sixteenths: 1 on them, 0 anywhere, -1 between |
| in her key | what part of all notes, and of the bass, are of her key, moved as she is moved, beside her own song |
| hers | for what part she is surely heard; how long her voice goes on without a cut; how much of the ten seconds after a blow is her hook |
| a record | loudness (BS.1770), range, blows and their rise and sub, clicks, clipping, holes, NaN |
| that genre | how like our own songs of that genre it is, by how strokes come again, how many there are, and where the sound lies |
| unlike | five genres of one song, and two seeds, moment by moment |

## What is not judged, and where
`faults.js` makes of each song a remix without fault, plants one fault after another, and writes down which measure sees its own (`own.json`, out of `out/own`). Beat, high strokes, hers, like her, key, range, blows, clicks, holes, clipping and loudness have to
see theirs in every song, or nobody is judged at all. Bass, low strokes, her voice and the hook may be blind in some song; there they say nothing about anybody, and the table names them. No bound is moved for that.
Low strokes read less than they are wherever a new kick falls on one of hers: what is not new is not counted. So strokes, likeness and voice stand beside what the faultless remix of the same song reads (`*`).
On her beat asks for her sixteenths, or, where the program says that it plays 3:2, 4:3 or double time and does, for the sixteenths of that, hung on her true beats. It says so by its notes (`she at BPM, N of our beats to one of hers`) and by its `score` (`at`, when each bar begins). Who plays across her and does not say so is heard against her sixteenths. `on0`, `high0`, `low0` are as they were measured up to REPORT.md, against her sixteenths alone: there only a high number says something.

What is left over of her own strokes once passed for new ones: up to REPORT-app.md each stroke of hers covered 10 ms round it, and with no band at all the beat read -0.16. Now it is 30 ms (`COVER` in ear.js), and it reads -0.02. Besides the number there is where the new strokes lie (`lies`): `way` (1 on the beat, -1 half a sixteenth beside), how `sure` that is, how many `ms` late, and what it `says`: on, beside, or nothing. That was found on one take of `drift` of which band and her were had apart, and tried on two others. In a song where the exam's late drums are not told from right ones it is not judged.

A silence is a fault unless it is no longer than a bar and it is as loud as it gets within that bar: then it is the breath before a blow (`breaths`). A drop-out of less than a bar in the midst of what is loud is taken for one as well. `hole0` is any silence. `rap` and `slow` hold their breath for about a second themselves, so up to 1.0 s in a remix of those may be hers.

"That genre" is told by our songs with somebody's own song laid over them (`over.js`), and for each song of hers by who never heard that one. A genre that is not told right in three of four there, of songs and guests unknown, is not judged. `genre0` is as learnt from our songs alone.

## What none of it can hear
Whether it is good. Whether the cut is witty or only there; whether the blow comes when one wants it; whether a voice that is whole sounds like her or like a telephone; whether the new chords say something about the old; whether one laughs.
A scream (it has no pitch: in `three` and `drift` her voice is not measured). A remix that plays her tune on other instruments and nothing of her recording is rightly hers to an ear, and only partly to this. "That genre" is what
our songs are, not what the genre is. And her songs here are no records: nobody breathed into them.
