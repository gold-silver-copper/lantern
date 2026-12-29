# Three ways to have breakcore's treble back, each in a checkout beside this one, and the old songs on the players of now.
set -e
for v in was high keen loud; do git worktree add -q ../$v HEAD; done
cp ../evening/songs/*.js ../was/songs/
# The glitter to the top of a music box, and the harpsichord where it was.
sed -i 's/top: 102/top: 105/; s/harpsichord({ level: -6, octave: 3 })/harpsichord({ level: -6 })/' ../high/songs/breakcore.js
# Only the three who glittered in the old songs, as those had them.
sed -i 's/other: \[musicbox({ level: -2 }).*harpsichord({ level: -6, octave: 3 })\]/other: [musicbox({ level: -4 }), pluck({ level: -5, bright: 0.85, octave: 3 }), lead({ level: -8, shape: "square", voices: 3, open: 3000 })]/; s/top: 102/top: 105/' ../keen/songs/breakcore.js
# All of them louder.
sed -i 's/musicbox({ level: -2 })/musicbox({ level: 1 })/; s/pluck({ level: -4, bright: 0.95/pluck({ level: -1, bright: 0.95/; s/lead({ level: -8, shape/lead({ level: -5, shape/; s/harpsichord({ level: -6, octave: 3 })/harpsichord({ level: -3, octave: 3 })/' ../loud/songs/breakcore.js
for v in high keen loud; do test -n "$(git -C ../$v diff --stat)"; git -C ../$v diff -U0 songs/breakcore.js | grep '^[+]  '; node --check ../$v/songs/breakcore.js; done
