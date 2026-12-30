// node test/lab/loud-all.js GENRE FROM TO: the loudness law over as many songs as one likes; it names every song that breaks it, not the first.
import { work } from "../laws/loud.js";

const [genre, from, to] = process.argv.slice(2);
let wrong = 0;
for (let n = Number(from); n <= to; n++) await work([genre, n]).catch((why) => { wrong++; console.log(why.message); });
console.log(`${genre} ${from} to ${to}: ${wrong} out of ${to - from + 1} are not as loud as they should be`);
process.exitCode = wrong ? 1 : 0;
