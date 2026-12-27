/* Checks that every practice question points to a real lesson (rooms.js), and that each lesson has a quick check,
   a flat drawing, a color and a description of its 3D picture. Run: node tools/check-lessons.mjs */
import { readFileSync } from "node:fs";
const read = f => readFileSync(new URL("../" + f, import.meta.url), "utf8"), html = read("index.html"), rooms = read("rooms.js"), pics = read("pictures.js");
const ids = [...html.matchAll(/id:"([LDIASC]\d+)"/g)].map(m => m[1]), box = rooms.slice(rooms.indexOf("const IDS"), rooms.indexOf("const LESSON_OF"));
const IDS = new Function(box + "return IDS")(), mapped = Object.values(IDS).flat().flatMap(s => s.split(" ")), bad = [];
const lessons = html.slice(html.indexOf("const LESSONS = {"), html.indexOf("function renderLessons"));
ids.filter(i => !mapped.includes(i)).forEach(i => bad.push(`question ${i} has no lesson in rooms.js`));
mapped.filter((x, i) => mapped.indexOf(x) !== i).forEach(i => bad.push(`question ${i} is in rooms.js twice`));
mapped.filter(i => !ids.includes(i)).forEach(i => bad.push(`rooms.js has ${i}, which is not a question`));
for (const tp in IDS) {
  const n = lessons.split(`\n ${tp}: [`)[1].split("\n ]")[0].split("\n  { u:").length - 1, colors = (pics.match(new RegExp(`set\\("${tp}", "([^"]+)"`)) || [])[1].split(" ").length;
  const alt = read("alt.js").split(`\n ${tp}: [`)[1].split("\n ]")[0].split("\n  N(").length - 1, asks = read("moving.js").split("const ASKS")[1].split(`\n ${tp}: [`)[1].split(/\) \]/)[0].split("\n  ask(").length - 1;
  Object.entries({ "rooms.js": IDS[tp].length, "pictures.js": colors, "alt.js": alt, "moving.js ASKS": asks }).forEach(([f, k]) => { if (k !== n) bad.push(`${tp}: ${n} lessons, but ${k} in ${f}`); });
}
console.log(bad.length ? bad.join("\n") : `${ids.length} questions, all lessons complete`); process.exit(bad.length ? 1 : 0);
