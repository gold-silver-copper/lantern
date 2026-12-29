# Keyboards, organs, bars, bells, gongs: what was read, and what came of it

"In part" means the sections named here were read, not the whole. HAL, AIP, Springer
and EDP asked for proof of not being a robot and were left alone, so several papers
one would expect here (Bank on phantom partials, Chabassier's piano, Ducceschi and
Touze's gongs, Hibbert's thesis, Gabrielli's clavinet) were not read and are not cited.

## Read

**Gongs and plates**
- A. Chaigne, C. Touze, O. Thomas, *Nonlinear vibrations and chaos in gongs and cymbals* (2005), Acoust. Sci. & Tech. 26(5), doi 10.1250/ast.26.403. Driven harder, a gong goes from its own modes to combinations of them to chaos; a flat one sinks in pitch as it dies (up to three semitones), a small domed one rises. Used: why energy climbs, and that a gong may glide. A Thai one measured here (Iowa's) sinks by 2 cents at most struck hard, and dies as fast struck half as hard: ours has no glide and no plate's law, only its measured partials.
- T. Humbert, C. Josserand, C. Touze, O. Cadot, *Phenomenological model for ... wave turbulence in vibrating plates* (2017), arXiv 1709.09884, most of it. One equation for energy moving up through the bands by its own cube; after a stroke the front rises as time to the 1/3. Used: `Plate` in struck.js is this equation on 14 bands.
- T. Humbert and others, *Wave turbulence in vibrating plates: the effect of damping*, arXiv 1709.09438, in part. Losses grow as frequency to 0.6 +- 0.05. Used as the start of the fit (it settled on 0.54). Four more fits of 2,280 turns each were nearer to the seven tam-tams fitted and none nearer to the four that were not (10.7 to 11.0 against 10.7): dropped.
- M. I. Auliel, B. Miquel, N. Mordant, *Wave turbulence buildup in a vibrating plate* (2015), arXiv 1509.02737, in part. The front measured on a steel plate: a short linear stage, then the climb, then losses win. Confirms the above.
- T. D. Rossing, *Acoustics of percussion instruments: recent progress* (2001), AST 22(3); *An update* (2004), AST 25(6), the second in part. Xylophone bars at 1:3, marimba 1:4 with the third best near 9.88; a pan's second and third modes at 2 and 3; a Chinese opera gong at 118, 178, 362, 504, 546 Hz. Agree with what the bars have.

**Bells and bowls**
- T. Nakanishi, T. Miura, T. Masaeda, A. Yarai, *Influences of the shapes of a temple bell's parts* (2004), AST 25(5), doi 10.1250/ast.25.340. Hojobo's bell: 137.8, 301.8, 378.6 Hz, beating 1.6 times a second because its two striking bosses load one of each pair. Used: `templebell`'s pairs.
- Y. Oguchi, T. Samejima, *Physical modeling of Japanese temple bells* (2023), AST 44(3), doi 10.1250/ast.44.292. A log on a shell: a harder log rings the higher modes; its first two partials come out right, the higher ones need the bell's details. Used: the log is a hard, heavy mallet.
- D. Terwagne, J. W. M. Bush, *Tibetan singing bowls* (2011), Nonlinearity 24, its acoustics. Modes go as the square of the waves round the rim; no bowl is round, so each is a pair. Agrees with `bowl`.
- W. A. Hibbert, *Building a bell sound* (2019) and *The strike note of bells* (2003), hibberts.co.uk. A bell of 6 cwt: 270, 540, 649.5, 805, 1078.5 Hz; the note heard is made by the evenly spaced rim partials, not by any one. Agrees with `churchbell`.

**Strings**
- J. O. Smith, *Physical Audio Signal Processing*, ccrma.stanford.edu/~jos/pasp, the piano and coupled string pages. A string's stretching drives waves along it: partials at the sums of others, heard in the lowest three octaves played hard. Used: `along`, `phantom`, their levels then measured (below).
- K. Ege, X. Boutillon, arXiv 1210.5688 (2012), and X. Boutillon, K. Ege, arXiv 1305.3057 (2013), both in part. A piano's board loses about 2% a radian, and over 1.1 kHz moves only between its ribs. Agrees with the board's resonances here.
- M. Ducceschi, *A modal model of the 1547 Trasuntino harpsichord* (2026), arXiv 2612.14918. The quill bends the string for 15 to 20 ms and slips in 50 us; the second string of a pair rings with the first; a dead key's noise matters. Slip already so. The scrape before it was tried at six levels: 0.2 was best on the two makers fitted, and brought a third, never fitted, from 8.33 to 7.95. In.

**The rest**
- K. J. Werner, J. S. Abel, *Modal processor effects inspired by Hammond tonewheel organs* (2016), Appl. Sci. 6(7) 185. Drawbars 3 dB a step; the lowest twelve wheels nearly square; neighbours leak. Steps as here; leaking not in yet.
- J. O. Smith, S. Serafin, J. Abel, D. Berners, *Doppler simulation and the Leslie*, CCRMA, in part. The horn measured every 15 degrees: part of its sound leaks from its base and does not turn. Not in yet.
- R. Ali, B. Khan, *Steelpan synthesis and intangible cultural heritage* (2024), doi 10.23919/eusipco63174.2024.10715113. The first mode's square drives the second at twice its pitch: that is why a pan's octave grows after the stroke. Here still by a fixed rise time.
- P. Bryde, L. Mahadevan, *Localization in musical steelpans* (2022), arXiv 2212.14465, its opening. Why a note stays in its dent. Nothing to use.
- F. Hohl, *Klang- und Abstrahlungsanalyse von mehrkanaligen Gamelan Klangsamples* (Graz 2008), phaidra.kug.ac.at o:11178. Partials of bonang, saron, demung, kempul and the great gong (46 and 87 Hz, nothing over 2 kHz). Used: all three small ones and `gong` under C3. The old ratios were wrong.
- G. Volpatti, *Detuned-unison accordion musette tuning* (2026), doi 10.54536/ajmp.v1i1.7687, in part. A three-reed musette at -5, 0, +15 cents. Within the range used here.
- L. Millot, C. Baumann, *A minimal model of free reeds*, arXiv 2401.01606; M. Abel, S. Bergweiler, R. Gerhard-Multhaupt, *Synchronization of organ pipes* (2006), physics/0506094; J. L. Moore, *Acoustics of bar percussion instruments* (1970): all in part, nothing taken.

## Measured here
- A Steinway B, its pedal up and down (VCSL): the pedal adds some 15 dB between a C4's partials, and it hardly fades in two seconds.
- The same, struck hard: peaks at exactly f8+f9 of C3 and f7+f8 of C4, 16 to 31 dB under the loudest partial, up to 19 dB more from a softer stroke to a harder.
- Chomei-ji's bell (Wikimedia Commons): 146.4 and 345.8 Hz ring for half a minute, the first swelling for three seconds; pairs at 424/428 and 474/476 Hz.
- A music box (Wikimedia Commons): nearly pure notes, octave and twelfth 18 to 47 dB under; 3 to 4 s at 1 kHz, 0.8 s at 2.2 kHz.

- A Thai gong (Iowa) struck hard and half as hard: 24 partials, fitted within three times what was measured (yardstick 4.6; the two strokes are 4.0 from each other). There is no second gong to hold it against. The energy law tried on it before was far off (10.5) and is now the tam-tam's alone.
- The upright fitted anew to 28 notes of a Knight and a Yamaha: on 20 notes of that Knight kept back, 9.57 became 8.28. (The kept-back notes are of one of the two fitted instruments.)

## Left out, the most audible first
1. Tonewheels: leaking wheels, the scanner's vibrato, the horn's still part.
2. A tam-tam's climb where it is small: the 22 inch one is further off than before.
3. Steel pan: its octave should grow with the force.
4. Harpsichord: the free second string.
5. Piano: the pedal's strings under 250 Hz; half pedal; the dampers' own sound.
6. Church bell, bowl, clavinet, accordion, bandoneon, steel pan: never held against a recording.
