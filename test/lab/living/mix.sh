# bash test/lab/living/mix.sh OTHER N...: the same numbers rendered here and there by turns, what they cost and their mixes in numbers.
other=$1; shift
mkdir -p out/here out/there
for n in "$@"; do
  node test/render.js living "$n" "$PWD/out/here/$n.wav" | sed "s/^/here $n: /"
  (cd "$other" && node test/render.js living "$n" "$OLDPWD/out/there/$n.wav") | sed "s/^/there $n: /"
done
echo THERE; node test/measure.js out/there/*.wav
echo HERE; node test/measure.js out/here/*.wav
rm -r out/here out/there
