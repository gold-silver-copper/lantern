import { Host } from "../../studio/host.js";
import { Heard } from "../../studio/heard.js";
import { barOf, RATE } from "../../engine/bars.js";
import { Wall } from "./wall.js";

const $ = (q) => document.querySelector(q), path = (genre) => `apps/slam/songs/${genre}.js`;
const colours = { dubstep: "#ff542e", trap: "#cbff32", "witch-house": "#c495ff", "black-metal": "#7ccfff", breakcore: "#ff558b" };
const genres = Object.keys(colours), wall = new Wall($("canvas"));
const host = new Host(told, genres.map(path));
let genre, number, score, heard, playing = false, pending = 0, wanted = 0;
const clock = (f) => `${Math.floor(f / RATE / 60)}:${String(Math.floor(f / RATE) % 60).padStart(2, "0")}`;
const url = (g, n) => `#${g}/${n}`;
for (const g of genres) {
  const a = document.createElement("a");
  a.textContent = g.replace("-", " "); a.href = url(g, 1); $("nav").append(a);
}
function fault(e) { $("output").textContent = e.message ?? e; }
function state(on) {
  playing = on;
  const label = on ? "Pause" : "Play";
  $("#play").ariaLabel = label; $("#play b").textContent = label;
  $("#play path").setAttribute("d", on ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M5 3v18l16-9z");
}
function open(bar = 0) {
  $("output").textContent = "";
  const [g, n] = location.hash.slice(1).split("/");
  genre = genres.includes(g) ? g : genres[0]; number = Math.min(9999, Math.max(1, parseInt(n) || 1));
  $("#number").value = number;
  document.documentElement.style.setProperty("--spot", colours[genre]);
  [...$("nav").children].forEach((a, i) => a.toggleAttribute("aria-current", genres[i] === genre));
  pending = bar;
  const file = path(genre);
  host.open(file, host.files[file], `${genre}/${number}`, { bar });
}
function told(m) {
  if (m.fault) { fault(m.fault); state(false); return; }
  if (m.written) {
    score = m.written; heard = new Heard(score); wanted = score.at[pending];
    wall.set(score, genre, colours[genre], host.files[path(genre)]);
    $("h1").textContent = score.title; document.title = `${score.title} / SLAMSCRIPT`;
    $("#details").textContent = `${score.bpm} BPM  /  ${score.key}\n${score.at.length - 1} bars`;
    $("#total").textContent = clock(score.frames); $("#play").disabled = false;
    $("#seek").max = score.at.length - 2;
    $("#rail").querySelectorAll("i").forEach((t) => t.remove());
    for (const s of score.sections.slice(1)) {
      const tick = document.createElement("i"); tick.style.left = `${100 * s.bar / (score.at.length - 1)}%`; $("#rail").append(tick);
    }
    draw();
  }
  if (m.ended) next();
}
function draw() {
  if (!score) return;
  const f = host.now?.score === score ? host.frame : wanted;
  const b = Math.max(0, Math.min(score.at.length - 1, barOf(score.at, f))), i = score.sections.findLastIndex((s) => s.bar <= b);
  const show = (q, s) => { if ($(q).textContent !== s) $(q).textContent = s; };
  show("#elapsed", clock(f)); show("#cue", `${String(i + 1).padStart(2, "0")} / ${score.sections[i].name}`);
  show("#bar", `Bar ${Math.min(score.at.length - 1, Math.floor(b) + 1)}`);
  $("#fill").style.width = `${100 * b / (score.at.length - 1)}%`;
  if (!$("#seek").matches(":active")) $("#seek").value = Math.floor(b);
  wall.draw(i, heard.at(f), f, host.trace(f));
}
async function toggle() {
  if (!score) return;
  try {
    if (playing) { state(false); await host.pause(); }
    else { await host.sound(); await host.resume(); state(true); }
  } catch (e) { fault(e); state(false); }
}
function next() { location.hash = url(genre, number >= 9999 ? 1 : number + 1); }
$("#play").onclick = toggle; $("#next").onclick = next;
$("#number").onchange = (e) => { location.hash = url(genre, Math.min(9999, Math.max(1, parseInt(e.target.value) || 1))); };
$("#seek").onchange = (e) => { open(+e.target.value); e.target.blur(); };
addEventListener("keydown", (e) => {
  if (!score || e.ctrlKey || e.metaKey) return;
  if (e.code === "Space") { e.preventDefault(); toggle(); }
  if (e.target.matches("input")) return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") open(Math.max(0, Math.min(score.at.length - 2, +$("#seek").value + (e.key === "ArrowRight" ? 4 : -4))));
  if (e.key === "ArrowUp") next();
});
addEventListener("resize", draw);
try { await host.start(); addEventListener("hashchange", () => open()); open(); } catch (e) { fault(e); }
function tick() { if (playing) draw(); requestAnimationFrame(tick); }
tick();
