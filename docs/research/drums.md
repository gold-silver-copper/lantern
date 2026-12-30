# Drums: what was read, and what came of it

Work in progress. "Read" means the text itself, in full or the part named.
Numbers are the sources' own unless it says "here".

## Read

- **S. Bilbao, 2012, Time domain simulation and sound synthesis for the snare drum**, JASA 131(1).
  [pdf](https://www.pure.ed.ac.uk/ws/files/11222120/1.3651240.pdf). Two heads, air and wires in full. The wires leave
  the head together and lose their order when they land again; with only an even cushion of air between the heads
  the sound is clearly poorer, since the lopsided modes are what makes the wires disorderly. *Being tried:* a lower head with modes of its own.
- **A. Torin, 2016, Percussion instrument modelling in 3D**, thesis, Edinburgh (6.4.4 and appendix A).
  [page](https://era.ed.ac.uk/handle/1842/31029). In a simulated snare the wires first land 7.3 ms after the stroke and
  scatter from 14 ms on. A real 40 cm floor tom starts sharp by 6 to 11 cents struck moderately, 33 to 44 hard and 40 to 67
  very hard (mean of 0.02 to 0.27 s). *Tried and dropped:* the
  toms recorded here (four kits' and VSCO's, heard alike) are about 310 cents over their rest 20 ms after a hard stroke and still
  about 110 at 250 ms. Ours start as high and are down within 160 ms; with Torin's glide they were further from the real ones.
- **S. Bilbao, A. Torin, V. Chatziioannou, 2012, Numerical modeling of collisions in musical instruments**, Acta Acustica 98
  (introduction, 7 and 8). [arXiv](https://arxiv.org/abs/1405.2589). A mallet leaves a membrane sooner the faster it comes. *Used* for how long a stick stays.
- **A. Chaigne, C. Touze, O. Thomas, 2005, Nonlinear vibrations and chaos in gongs and cymbals**, Acoust. Sci. Tech. 26(5).
  [pdf](https://www.jstage.jst.go.jp/article/ast/26/5/26_5_403/_pdf). Modes trade energy where their pitches fit together,
  because the shell is curved; driven harder a cymbal turns chaotic, with few active degrees of freedom. *Used* for `chaos`.
- **T. Humbert, C. Josserand, C. Touze, O. Cadot, 2017, Phenomenological model for predicting stationary and non-stationary spectra
  of wave turbulence in vibrating plates.** [arXiv](https://arxiv.org/abs/1709.09884). One diffusion equation for energy over pitch,
  with loss, agrees with the full plate equations; left alone the top climbs as the cube root of time. *Being tried* as the whole of a cymbal's bloom.
- **T. Humbert and others, Wave turbulence in vibrating plates: the effect of damping**, Europhys. Lett. 102 (2013).
  [arXiv](https://arxiv.org/abs/1709.09438). Loss in steel plates grows as pitch to the 0.6 (give or take 0.05); more loss, a steeper spectrum.
- **J. Woodhouse, euphonics.org**: [3.6 Tuned drums](https://euphonics.org/3-6-tuned-drums/) (a kettle's lopsided modes at 1, 1.5, 2, after
  Christian and others 1984: *used*), [12.5 Crash!](https://euphonics.org/12-5-crash-cymbals-and-their-relatives/) (a tam-tam's energy goes from under 1 to over 5 kHz in about a
  quarter of a second; a cymbal's higher the harder it is hit), [12.3 Getting a buzz](https://euphonics.org/12-3-getting-a-buzz/) (each landing of a wire is a short push, and
  that is where the brightness comes from: *used*), [12.1 The mechanics of bouncing](https://euphonics.org/12-1-the-mechanics-of-bouncing/)
  (part read: a stick rings too, and takes over 15 dB out of its own push near its first pitch; a light stiff one may strike twice. *To try.*)
- **G. Sathej, R. Adhikari, 2008, The eigenspectra of Indian musical drums** (introduction and model). [arXiv](https://arxiv.org/abs/0809.1320).
  A patch eight times as dense makes a skin's low modes harmonic. Not needed: no kit has a tabla.

## Not opened

HAL's files (it keeps out automated readers): hal-01134639 (Ducceschi and Touze 2015, impacted plates) and hal-00810591. Zenodo
(it has shut out this network): Werner, Abel and Smith's TR-808 cymbal (SMC 2014), the timpani model "Kettle" (SMC 2010).
Named in our code until now without having been read, and taken out: Rossing and others 1992, Dahl 1997, Repp 1987.

## What our drums still leave out, most audible first (a judgement, not a measurement)

1. A tom's pitch falls in two stages, fast and then slowly; ours only fast.
2. A cymbal's bloom is drawn, not reckoned.
3. The wires all ride one motion of the lower head.
4. Strokes on what still rings are added, not struck.
5. The kit does not answer itself: no wires under the kick.
6. The stick has no voice, and never strikes twice.

## Fast strokes

[Mynett](https://www.soundonsound.com/techniques/mixing-metal) (read, SOS)
keeps feet unusually even in extreme metal but insists on dynamics in snare
rolls. [Räsänen et al.](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0127902)
(read, CC BY) find recurring accents and longer correlations on a single
pop hi-hat. Not measurements of blast beats. Here a run within 180 ms shares
stick height and position, the latter heard as a change in brightness. The
second hand has less reach, a hard stroke gives more back. The kick has much
less of this and its last stroke dies faster under the returning beater.
The amounts and times are playing choices. Three takes on each crash and
china avoid a forced two-stroke pattern without duplicating whole long tails
for each hand. Repeats on tape are still repeats of the same performance.
