# Plucked strings and guitars: what was read, and what came of it

Only what was opened is here; of the long theses, the chapters named. *Used* is in the players;
*being tried* is written but not proven on recordings kept back. All of that but `clean` and the amplifier lies
on the branch `inst/plucked-next`, and is stopped: see the end.

## The bridge that buzzes

- **S. Siddiq, 2012, "A Physical Model of the Nonlinear Sitar String", Archives of Acoustics 37(1).** [pdf](https://journals.pan.pl/Content/101574/PDF/10_paper.pdf)
  A sitar string recorded dry against a model with and without a flat bridge and stiffness. The falling formants and the partials that trade energy come only with both; with either alone they are weak or missing.
  *Being tried:* our sitar and tanpura had no stiffness at all.
- **M. van Walstijn, J. Bridges, S. Mehes, 2016, "A Real-Time Synthesis Oriented Tanpura Model", DAFx-16.** [pdf](https://pureadmin.qub.ac.uk/ws/files/94023894/25_DAFx_16_paper_08_PN.pdf)
  A tanpura string in 133 modes with one stiff contact and a damped thread, all its numbers given (C3: 1 m of steel, 0.14 mm in radius, 33.1 N; losses 0.6, 6.5e-3 and 5e-6; thread at 5 mm, bridge at 10). The sound opens for some 500 ms after the stroke. Its body, struck, gives little under 200 Hz.
  *Being tried:* run offline as written (bloom from 270 to 2070 Hz in a second at C3, the same at a third of the force), it is the yardstick for our tanpura, for no recording was to be had.
- **C. Issanchou, S. Bilbao, J.-L. Le Carrou, C. Touzé, O. Doaré, 2017, "A modal-based approach to the nonlinear vibration of strings against a unilateral obstacle", JSV 393.** [HAL](https://hal.science/hal-01461730/document)
  Such a model against a measured string (G3, 0.43 mm, B = 1.78e-5), with the stop 6 mm from the end: the same waveform for seconds, 36 modes' losses within 25%. Energy goes faster with the stop near the end than without, because it goes to the high partials.
  *Being tried:* the reason the simulation above may stand in for a recording.
- **J. Woodhouse, euphonics.org, 12.3 and 12.3.1, after C. Valette and C. Cuesta 1993.** [page](https://euphonics.org/12-3-getting-a-buzz/)
  A rigid stop 5 mm from the end of 0.99 m, exactly on the string's line of rest. Without stiffness the "Indian" formant is gone.
  *Being tried:* our stop. What goes back from it is the lesser of the wave that comes and the wave of a moment ago: one comparison a sample.

## How a note falls

- **J. Woodhouse, euphonics.org, 5.4 and 5.4.4 to 5.4.6.** [page](https://euphonics.org/5-3-synthesising-plucked-strings/)
  Synthesis of a pluck from string and body. A string loses to the air (as the root of frequency), inside itself (bending, as its cube), and to the body. What is heard lies between the bridge's speed and its acceleration.
  *Used:* checks our one filter of losses; it falls between those laws.
- **J. Woodhouse, euphonics.org, 7.3, after G. Weinreich 1977.** [page](https://euphonics.org/7-3-multiple-strings-and-double-decays/)
  Two stages of decay need the body to take more than the air does. On a steel guitar that is so only near its resonances (98, 182 and 348 Hz on his), on a lute over most of its range, on a piano everywhere.
  *Being tried:* `takes`: each note's quick stage is as quick as the body is ready to move at that note.
- **A. Paté, 2014, thesis, "Lutherie de la guitare électrique solid body".** [HAL](https://theses.hal.science/tel-01127562/document)
  Decay of every note of a solid guitar's G string predicted from string and neck; a dead spot at one fret loses more than 2 s against its neighbours. The worst for one way of swinging is in the plane a pickup hardly hears.
  *Not used:* one note in twenty, and mostly not heard through a pickup.
- **J.-L. Le Carrou, A. Paté, B. Chomette, 2019, "Influence of the player on the dynamics of the electric guitar", JASA 146(5).** [HAL](https://hal.sorbonne-universite.fr/hal-02495624/document)
  The neck's modes (56, 93, 163, 171, 326, 379 Hz, losses 0.4 to 1.8%) and what the hand and lap add.
  *Not used,* for the same reason.

## The pluck

- **D. Chadefaux, 2012, thesis, "Musician/instrument interaction: the case of the concert harp".** [HAL](https://theses.hal.science/tel-00828314/document)
  Ten harpists filmed. They pluck between a third and two fifths of the way along; the finger lies on the string for 60 to 430 ms and slips off in 1.2 to 6 ms; the string starts 7 to 43 degrees out of the plane of the strings, 4 mm aside and at 2 m/s, each player in a way of their own.
  *Still to do:* our harp plucks a fifth of the way along and lets go ten times too fast.
- **J. Woodhouse, euphonics.org, 7.4.** [page](https://euphonics.org/7-4-add-a-touch-of-nonlinearity/)
  A hard-plucked harp note glides down in pitch, and has partials at sums and doubles of the string's own, strongest near twice the note: the string's stretching pulls the board. A lute's flesh-plucked string is bright because it is slack and touches a fret as it comes over.
  *Being tried:* `fret` on the lute, and a glide that goes with the square of the swing. *Still to do:* `square`, the doubled partial, on the harp.
- **G. O. Paiva, 2017, thesis, "Vibroacoustic Characterization and Sound Synthesis of the Viola Caipira".** [HAL](https://theses.hal.science/tel-01745927/document)
  A pair of strings is plucked twice, 14 ms apart in the pluck he filmed, and the two may strike each other. The strings not played hold up the end of a note.
  *Being tried:* `apart` for lute, oud, tambura and kanun. The strings' collisions are not made.

## Bodies

- **E. Değirmenli, 2026, "The acoustic role of rosette design in the oud", Rast 14(3).** [pdf](https://dergipark.org.tr/en/download/article-file/5516421) and **2026, "Effects of peg systems on ... an oud".** [pdf](https://turkorganolojidergisi.com/index.php/tod/article/download/42/33)
  An oud struck: its air at 137 to 145 Hz, its board near 225; regions at 200 to 220, 225 to 245 and 260 to 300 Hz.
  *Being tried:* our oud's body, whose numbers had been from memory and were wrong.
- **J.-L. Le Carrou, 2006, thesis, "Vibro-acoustique de la harpe de concert".** [HAL](https://theses.hal.science/tel-00133443/document)
  Air and board move together below 160 Hz; the two first modes of a harp of its size lie at 112 and 146 Hz. Strings not played answer in pairs.
  *Checked:* our fitted harp has its first at 109.
- **K. Kita, K. Seo, 2026, "Sub-Bass Resonance in Koto Performance on Tatami", Acoust. Sci. & Tech.** [pdf](https://www.jstage.jst.go.jp/article/ast/advpub/0/advpub_e26.32/_pdf)
  A 13-string koto (C3 to C5) on a straw mat has 50 Hz for 0.2 s at -10 dB and 29 Hz for 0.7 s at -20 dB under its notes; on tile it has not.
  *Not used:* it is the floor's, and would muddy a mix.

## Pickup, amplifier, box

- **C. Batchelor and others, 2024, "Guitar Pickups I", arXiv 2409.19782.** [pdf](https://arxiv.org/pdf/2409.19782)
  Coils of 5000 to 12000 turns: more turns, louder and lower in resonance (about 13 kHz at 8350 turns, with no lead on it).
  *Checked:* ours resonate at 3 to 5 kHz, as with a lead's capacitance.
- **S. Fenton, 2021, "Modelling of the Fender Bassman 5F6-A Tone Stack", arXiv 2110.02285.** [pdf](https://arxiv.org/pdf/2110.02285)
  The three knobs of a passive stack and how each moves the others.
  *Not used:* our rigs stand still, so two fixed bands do its work.
- **J. O. Smith, "Physical Audio Signal Processing", online book.** [book](https://ccrma.stanford.edu/~jos/pasp/)
  Plucks as a spring that lets go, the two ways of swinging coupled at the bridge, pitch that falls with tension, feedback from an amplifier.
  *Checked* against our string.

## Recordings that taught as much as papers

- **Marshall JVM 410H (CC BY 4.0), [Zenodo 7970723](https://zenodo.org/records/7970723).** One guitar's signal, and what the amplifier made of it, at many settings of its knobs (four gains were used).
  Ours, fed the same, was 5.4 from it (the distance of `test/like.js`); fitted on half the passages it is 2.6 from the other half, with the same crest (9.6 dB), and nearer at gains it was not fitted to (6.0 to 3.9, 5.9 to 4.2). It clips in one place, after 12 dB of lift over 720 Hz, not a little in three.
  *Still to do:* our rigs.
- **Guitar-TECHS (CC BY 4.0), [arXiv 2501.03720](https://arxiv.org/abs/2501.03720).** Direct signal and miked box at once: flat to 600 Hz, 5 dB down from 700 to 1600, up again to 5 kHz, then a cliff. Ours has its peak at 2.5 kHz.
  *Still to do:* our box.
- **FreePats' FSBS and three guitars kept back (CC0; Geoff's CC BY 4.0).** `clean` had been fitted to two players of Guitar-TECHS
  with the tone turned down as well, and was dull over the ninth fret. Fitted to FSBS' bridge pickup alone it is nearer to every
  guitar that could be had (distance of `test/like.js`, before and after): Geoff's Guitar DI 10.2 and 8.0, never looked at
  before; Black 14.0 and 10.4; Shinyguitar's pickup 16.4 and 13.3; FSBS itself 13.8 and 9.0. On open low strings it is further,
  by 1 to 2.5 on Geoff's and Shinyguitar's. It costs the same.
  *Undecided, on the branch `inst/plucked-clean`:* the two players it was taken from may well be further now, and Zenodo refuses
  the Lab their notes. It needs a trim of 16 in place of 3.5.

## What we measure against, and by what leave

Looked up on 29 December 2026. All of it is only measured, in the Lab; none is in the repository, in a song or in out/.

- VSCO 2 CE and VCSL (Versilian Studios): CC0.
- FreePats' Spanish guitar, FSBS (direct and two rigs) and Yamaha RBX: CC0.
- FreePats' FSS Seagull: GPL 3 or later with an exception for music; we pass nothing of it on.
- University of Iowa: "may be downloaded and used for any projects, without restrictions".
- Karoryfer's Shinyguitar, Emilyguitar, Black And Green Guitars, Black And Blue Basses: CC0.
- Geoff's Guitar DI (Geoffrey Waggott): CC BY 4.0, named here.
- Guitar-TECHS (Pedroza and others 2025), Zenodo 14963133: CC BY 4.0. Its page says open, version 1 of April 2025, the files
  listed; the Lab was nevertheless refused `P1_singlenotes.zip` (403), so the refusal is of the asker, not of the licence.
- Marshall JVM 410H (Miklanek and others), Zenodo 7970723: CC BY 4.0.
- Zenodo's robots.txt allows a record's files, ten seconds apart, and closes the rest of its API; Freesound's shuts us out, and
  nothing is taken from there. Who refuses a file is not asked again in that run (`fetched` in test/like/plucked.js).

## What our models still leave out, the most audible first

1. The amplifier's one hard knee, and a box as measured.
2. The bloom of sitar and tanpura; theirs dies some 2 dB a second too soon still.
3. The harpist's place and finger, the doubled partial, the glide.
4. Notes that fall as fast as the body lets them, each its own.
5. Fingers: the noise of letting go, of shifting on wound strings, a finger laid on the string before the next note.
6. The strings of a pair striking each other.
7. The strings nobody plays, on guitars.
8. Dead spots.

## What lies on `inst/plucked-next`

Written on the code as it was before it was made smaller, and stopped, for there is no free recording to judge it by:

- a bridge the string can lift off but not go through, for sitar and tanpura. Against the simulation of van Walstijn and
  others the tanpura opens as it should (270 to some 2000 Hz in a second at C3), and dies some 2 dB a second too soon.
- the oud's box by the measured figures above; new rows for lute, kora, kanun and tambura, by reasoning alone.
- `takes` (a note near one of the box's own falls faster), `apart` (the strings of a pair one after the other), `fret`
  (a slack string touches the neck once), `square` (the doubled partial): the harp and the guitars do not use them yet.

Whoever goes on needs recordings first, or a listener.

Not opened, and so not leant on: *A Review of Digital Techniques for Modeling Vacuum-Tube Guitar Amplifiers* (CMJ 33/2), Bilbao and Torin's fretboard paper (Edinburgh refuses robots), Woodhouse's banjo paper (EDP refuses), the oud bracing paper (Springer was down).
