// Builds Code.gs, the script to paste into Google Apps Script, from sender.js and the lessons inside index.html.
// After changing sender.js or a lesson used in WEEKLY, run:  node tools/reminders/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const here = fileURLToPath(new URL(".", import.meta.url));
const html = readFileSync(here + "../../index.html", "utf8");
function slice(from, to){
  const a = html.indexOf("\n" + from), b = html.indexOf("\n" + to, a);
  if (a < 0 || b < 0) throw new Error(`Can't find "${from}" … "${to}" in index.html`);
  return html.slice(a, b);
}
const LESSONS = vm.runInNewContext([
  slice("const STR = {", "let lang ="), slice("const v = s =>", "let lvl ="), slice("const y = v(\"y\")", "const quiz ="),
  slice("const WX = {", "const wxShown"), slice("const P2 =", "function renderLessons"), "LESSONS"
].join("\n"));

// One lesson per Sunday (topic and position in that topic), plus an extra one for BC students in the second half.
const FIRST = "2026-12-27", LAST = "2027-05-09"; // LAST is the evening before the exam and has its own message
const WEEKLY = [
  ["limits", 1], ["limits", 2], ["limits", 3], ["derivatives", 0], ["derivatives", 2], ["derivatives", 3], ["derivatives", 4],
  ["derivatives", 5], ["derivatives", 6], ["applications", 1], ["applications", 3, "integrals", 4], ["applications", 4, "integrals", 5],
  ["applications", 5, "series", 0], ["integrals", 0, "series", 1], ["integrals", 1, "series", 2], ["integrals", 3, "series", 3],
  ["applications", 6, "series", 4], ["applications", 7, "series", 5], ["limits", 4]
];
const lesson = (tp, i) => {
  const l = LESSONS[tp][i];
  for (const s of [l.t, l.idea, l.warn]) for (const k of ["en", "mn"]) if (!s[k] || /<\/?[a-z]/i.test(s[k])) throw new Error(`${tp} ${i}: missing text, or HTML in it`);
  return l;
};
const weeks = WEEKLY.map(([tp, i, btp, bi], n) => {
  const l = lesson(tp, i), d = new Date(Date.parse(FIRST) + n * 7 * 864e5).toISOString().slice(0, 10);
  const w = { d, t: l.t, i: l.idea, w: l.warn, u: `${tp}.html#lesson-${i + 1}` };
  if (btp) w.bc = { t: lesson(btp, bi).t, u: `${btp}.html#lesson-${bi + 1}` };
  return w;
});
weeks.push({ d: LAST, last: true });
if (Date.parse(LAST) - Date.parse(weeks.at(-2).d) !== 7 * 864e5) throw new Error("The weeks don't lead up to LAST");
const src = readFileSync(here + "sender.js", "utf8");
writeFileSync(here + "Code.gs", src.replace("[/*WEEKS*/]", () => "[\n" + weeks.map(w => "  " + JSON.stringify(w)).join(",\n") + "\n]"));
console.log(`Wrote Code.gs with ${weeks.length} weeks`);
