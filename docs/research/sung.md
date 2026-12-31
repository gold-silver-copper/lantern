# Voices: what was read, and what came of it

Every source here was opened and read, at least the parts that measure
something. What could not be opened is at the end.

The singers' mouths are fitted to VocalSet (Wilkins and others 2018,
zenodo.org/records/1193957, CC BY 4.0), the shriek and the growl to EMVD (CC BY
4.0). Nothing in the player is fitted to recordings of a stricter licence.

## Sources

- **H.-L. Lu (2002), Toward a high-quality singing synthesizer with vocal texture control**, thesis, Stanford. [ccrma.stanford.edu/~vickylu/thesis](https://ccrma.stanford.edu/~vickylu/thesis/).
  Fits the LF pulse and its one shape number Rd to sung notes: Rd falls as the pulse gets stronger, faster in pressed than in normal voice; the breath is a steady floor and a hump of noise in step with the folds.
  *Used:* our folds are that pulse, Rd falls with force, and the breath is louder while they are open.
- **C.-Y. Yu, G. Fazekas (2024), GOLF: a singing voice synthesiser with glottal flow wavetables and LPC filters**, TISMIR 7. [doi.org/10.5334/tismir.210](https://doi.org/10.5334/tismir.210).
  A table of LF pulses and all-pole filters is as good as neural vocoders with far fewer numbers and ten times less work.
  *Used:* the same plan as ours (tables of pulses, read between two shapes); it says the plan is sound.
- **D. Klatt (1980), Software for a cascade/parallel formant synthesizer**, JASA 67. [PDF](https://www.fon.hum.uva.nl/david/ma_ssp/doc/Klatt-1980-JAS000971.pdf).
  Tables of where formants aim for each English vowel and consonant, how wide they are, and how each burst and hiss is spread; a nasal is best made by its murmur and by the vowel beside it being nasal too; noise in v and z comes and goes with the folds.
  *Not used yet:* our consonants aim where we guessed; tried with his numbers, they came nearer to sung words by a first measure, but were never proved.
- **D. H. Klatt, L. C. Klatt (1990), Analysis, synthesis, and perception of voice quality variations among female and male talkers**, JASA 87.
  Open-glottis tracheal coupling in breathy and whispered voice widens B1 toward 400 Hz (and higher formant bandwidths), steepens spectral tilt by 15–20 dB at 3 kHz (open quotient ~75%), and suppresses upper-formant ringing.
  *Used:* breathiness-scaled formant bandwidth widening (`WIDE_OPEN`), steeper LF `Rd`, collar suppression, disabled `R1:f0` tuning in whisper, and separate voiced/noise live RMS leveling.
- **L. Bailly, N. Henrich, X. Pelorson (2010), Vocal fold and ventricular fold vibration in period-doubling phonation**, JASA 127. [hal-00481069](https://hal.science/hal-00481069).
  Filmed at 2000 frames a second: in a growl like Tuvan or Tibetan low voices the false folds meet once in two pulses, out of step with the true ones, and the pitch heard is theirs, an octave down.
  *Used:* see the next.
- **L. Bailly and others (2014), Ventricular-fold dynamics in human phonation**, JSLHR 57. [hal-00998464](https://hal.science/hal-00998464).
  72 gestures of five people: false folds move in all throat singing, 16 of 17 growls and 15 of 17 shouts, in step in the first and out of it in the others. By themselves they ring near 70 Hz with a Q of about 3, and the air of the true folds drives them.
  *Used:* the one mechanism that took the place of three patches (growl, rasp, fry): false folds that keep step under monks, and go their own way in screams. Fitted to other people's screams, their own way came out at 67 a second.
- **C. Bergevin and others (2020), Overtone focusing in biphonic Tuvan throat singing**, eLife 9. [doi.org/10.7554/eLife.50476](https://doi.org/10.7554/eLife.50476).
  The whistle is not a second source: the second and third formants merge at 1.5 to 2 kHz, within 40 to 60 ms.
  *Used:* the overtone monk; its recordings (CC0) are what he is held to.
- **H. Nomura, T. Funada (2007), Effects of the false vocal folds on sound generation by an unsteady glottal jet**, Acoust. Sci. & Tech. 28. [doi.org/10.1250/ast.28.403](https://doi.org/10.1250/ast.28.403).
  Impingement of the glottal jet on adducted false vocal folds generates broadband supraglottal turbulence upstream of the vocal tract.
  *Used:* bandpass false-fold jet turbulence injected before the five formants in screams.
- **O. Nieto (2008), Voice transformations for extreme vocal effects**, thesis, UPF. [zenodo.org/records/3744705](https://zenodo.org/records/3744705).
  Rough voices are pulses in groups: two in a rattle, three in a growl, two to five at random in fry/distortion; a lowered larynx stretches a growl's tract to 80–85% of modal formant frequencies.
  *Used:* per-period macropulse grouping (`[2,3]` shriek, `[2,5]` fry, `[3,4]` growl) and `size: 1.22` lowered-larynx growl tract.
- **S. R. Moisik, J. H. Esling (2010), Examining the acoustic contributions of the epilaryngeal tube**; **T. Yoshinaga, Z. Zhang (2025)**, JASA 157 [PMC11968131](https://pmc.ncbi.nlm.nih.gov/articles/PMC11968131/).
  Epilaryngeal constriction shapes a 2.5–3.5 kHz resonance that cuts through dense mixes. *Used:* per-scream epilaryngeal collar.
- **P. Arias and others (2020), ANGUS**, PLOS ONE / IRCAM (MIT). [forumnet.ircam.fr/product/angus](http://forumnet.ircam.fr/product/angus).
  High-passing amplitude-modulated subharmonic sidebands above `4*f0` adds crisp vocal roughness without muddy low-end rumble.
  *Used:* second-order HPF at `clamp(4 * f0, 600, 3200)` Hz before pre-tract clipping in screams.
- **M. Tailleur and others (2024), EMVD dataset**. [arXiv 2406.17732](https://arxiv.org/abs/2406.17732), recordings CC BY 4.0.
  27 singers, clear and in four distorted techniques; the partials of the clear voice are wholly altered in the others.
  *Used:* shriek and growl are fitted to the odd-numbered singers and judged by the even ones, as far off as this (dB; one of those from the nearest other: 7.8 and 7.4): shriek 12.0 before, 10.8 now; growl 11.1 before and now. In how rough, how noisy and how bright they are: shriek 15.3 off before, 9.9 now; growl 15.0 before, 10.9 now. (The fit's own run gave the shriek 7.9. Since then its numbers were rounded and the false folds' clock mended; which of them moved it was not measured apart. Either sends a scream down another course of chances, so part of the 7.9 was luck.)
- **V. Kalbag, A. Lerch (2022), Scream detection in heavy metal music**. [arXiv 2205.05580](https://arxiv.org/abs/2205.05580).
  Sorts screams into high, mid and low fry and layered. *Not used:* its music has instruments in it.
- **J. Engelberg, J. Schwartz, H. Gouzoules (2021), The emotional canvas of human screams**, PeerJ 9. [doi.org/10.7717/peerj.10990](https://doi.org/10.7717/peerj.10990).
  Thirty screams: anger lies near 350 Hz and is roughest, fear near 1400 Hz, joy near 2200 Hz and cleanest; they last one to two seconds.
  *Used:* a cry is not a metal shriek; the howl is not held to metal singers, and so to nobody.
- **A. Anikin, K. Pisanski, D. Reby (2020), Do nonlinear vocal phenomena signal negative valence or high emotion intensity?**, R. Soc. Open Sci. 7. [PMC7813245](https://pmc.ncbi.nlm.nih.gov/articles/PMC7813245/).
  900 listeners: subharmonics, sidebands and chaos each make a voice more aversive and more intense.
  *Used:* cracks, broken step and noise grow towards the end of a long scream.
- **A. Anikin (2025), Acoustic estimation of voice roughness**. [doi.org/10.3758/s13414-025-03060-3](https://doi.org/10.3758/s13414-025-03060-3).
  Half of heard roughness is explained by how much loudness moves at 50 to 200 Hz.
  *Used:* how we measured roughness while fitting the screams.
- **H. Cuesta and others (2018), Analysis of intonation in unison choir singing**. [zenodo.org/records/2649950](https://zenodo.org/records/2649950).
  Sixteen singers one by one: at any moment those of a part are 16 to 30 cents apart, basses most; vibrato near 5 Hz.
  *Used:* the choir's spread is checked by it: ours are 23 to 31 cents apart.
- **J. Sundberg (1994), Perceptual aspects of singing**, J. Voice 8. [PDF](https://phaidra.kug.ac.at/detail/o:54429.pdf).
  The third to fifth formants drawn together make men's and altos' ring, lowest in basses (2.4 kHz); a soprano given one sounds wrong; louder is brighter; the pitch heard of a vibrato is its middle.
  *Used:* the ring, by kind of voice; sopranos have hardly any.
- **N. Henrich, J. Smith, J. Wolfe (2011), Vocal tract resonances in singing**, JASA 129. [hal-00569451](https://hal.science/hal-00569451).
  Measured at the lips: sopranos put the first resonance on the note when it is high, altos also on the second partial, tenors on the second and third, each his own way.
  *Used:* the first is never under the note. *Not used:* the rest, which differs from one person to another.
- **M. Garnier and others (2010), Vocal tract adjustments in the high soprano range**, JASA 127. [hal-00480078](https://hal.science/hal-00480078).
  The same up to C6 and past it, where the second resonance follows twice the note. *Used:* as above, to C6.
- **I. Titze (2008), Nonlinear source-filter coupling in phonation: theory**, JASA 123. [PMC2811547](https://pmc.ncbi.nlm.nih.gov/articles/PMC2811547/).
  A narrow collar over the folds lets the mouth act back on them: it skews the pulse, and pitch may jump where a partial crosses a formant.
  *Used:* the skew is in the pulse's shape. *Not used:* the acting back, which would need folds that move by themselves.
- **M. Rothenberg (1988), Acoustic reinforcement of vocal fold vibratory behavior in singing**, in Vocal Physiology, Raven Press. [rothenberg.org](http://www.rothenberg.org/Acoustic-Reinforcement/Acoustic-Reinforcement.htm).
  Two sopranos with a tube before the mouth: detuned, their folds swing less, but only above about D5. *Not used:* small, and different in the two.
- **M. Echternach and others (2016), Morphometric differences of vocal tract articulators in different loudness conditions in singing**, PLOS ONE 11. [doi.org/10.1371/journal.pone.0153792](https://doi.org/10.1371/journal.pone.0153792).
  Louder, on "a", the lips, jaw and throat open wider and the larynx sinks. *Not used yet:* our mouth does not open with force.
- **L. Johnson-Read, E. Schubert (2010), Lieder singers delay vibrato onset**, ISMA. [PDF](https://www.acoustics.asn.au/conference_proceedings/ICA2010/cdrom-ISMA2010/papers/p58.pdf).
  Vibrato is some 100 cents either way in lieder and 150 in opera, and begins later in lieder.
  *Used:* late and up to a semitone; ours is the lieder singer's.
- **S. Whiteside (2001), Sex-specific fundamental and formant frequency patterns**, JASA 110. [eprints.whiterose.ac.uk/1941](https://eprints.whiterose.ac.uk/1941/).
  Formants from seven years of age to grown. *Used:* a treble's mouth is a shorter woman's.
- **S. Shankar, P. Bryde, L. Mahadevan (2022), Geometric control of topological dynamics in a singing saw**, PNAS 119. [PMC9169918](https://pmc.ncbi.nlm.nih.gov/articles/PMC9169918/).
  Bent to an S, one mode is caught where the bend turns, and rings by itself, nearly pure, for several seconds; bent to a J it dies at once.
  *Used:* one way of the blade, that goes on when the bow has left.
- **J. Wolfe and others, Voice acoustics**, UNSW. [phys.unsw.edu.au/jw/voice.html](https://www.phys.unsw.edu.au/jw/voice.html).
  A whisper is wide noise at the folds through the same mouth. *Used:* that is how we whisper.
- **P. Chandna, H. Cuesta, E. Gómez (2020), A deep learning based analysis-synthesis framework for unison singing**, ISMIR. [arXiv:2009.09875](https://arxiv.org/abs/2009.09875).
  Across the Choral Singing Dataset, singers in a section differ by 0 to 50 cents (mean ~20 cents) and span ~93 to 134 ms across voiced/unvoiced transitions (~30 to 40 ms SD); listening tests confirm both pitch and timing dispersion together are needed for unison perception.
  *Used:* staggered mid-phrase pitch and vowel transitions (`aimHz`/`aimAt` and shifted `plan`), wider per-singer vibrato rate spread (4.6 to 6.1 Hz), slow independent dynamic walk (~±1 dB), and wider formant/pan dispersion in `choir`.

## Not to be had

Lu (2000, ICMC), Ternström (2003), Sakakibara, Prame, Nordenberg and Sundberg,
Peterson and Barney and Arnal and others were shut to us or only met in others'
words. What rested on them now rests on the above or on recordings.

## What our voices still leave out, the most audible first

1. The howl is held to no recording. Those we could have used do not allow
   commercial use; beside them it was some 12 dB too dull at 1 to 2 kHz.
2. Men's soft "i" and "u" on low notes are 10 to 20 dB too dull at 1 to 3 kHz:
   sung softly our folds go too slack (measured, notes nothing was fitted to).
3. Breath has 10 to 20 dB too much under the note (measured).
4. Consonants, and "e", are guesses that no recording was held to.
5. The mouth does not open wider with force (Echternach 2016).
6. After a rest a consonant begins on the beat, so its vowel is late.
7. Folds do not feel the mouth: no jump of pitch where a partial crosses a
   formant (Titze 2008). Rarely heard in a trained voice.
8. Treble, witch, whisper, shout, talkbox, theremin and saw are held to no recording.
