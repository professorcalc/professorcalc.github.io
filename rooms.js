/* The Progress page: which lesson to do next. Every practice question belongs to one lesson (LESSON_OF),
   so the questions a student still has wrong point to the exact lessons behind them.
   When you add a question to Q in index.html, add its id here too: tools/check-lessons.mjs lists the ones that are missing. */
(() => {
"use strict";
const $ = i => document.getElementById(i), say = (en, mn) => L(N(en, mn));
/* topic: one line per lesson, in the order of LESSONS. A question can belong to a lesson of another topic. */
const IDS = {
  limits: [
    "L4 L6 L28 L40 L42 L43",
    "L1 L3 L9 L11 L14 L15 L16 L17 L22 L25 L31 L35 L39 L41 L45 L47 L48 L52 L56 L57",
    "L2 L7 L8 L10 L13 L18 L19 L20 L21 L26 L30 L33 L34 L37 L38 L49 L53 L54 L55",
    "L5 L23 L24 L50 L58",
    "L12 L44 L51 C3 C4 C13 C32 C33" ],
  derivatives: [
    "L29 D9 D10 D35 D39 D65 D66 D67 D69",
    "D4 D13 D18 D19 D23 D24 D34 D41 D44 D45 D46 D47 D48 D49 D50 D51 D52 D76",
    "D5 D15 D25 D29 D30 D33 D55 D56 D60 C19",
    "D1 D2 D6 D7 D12 D17 D20 D21 D22 D26 D38 D53 D54 D57 D58 D59 D68 C1",
    "D3 D14 D27 D31 D32 D43 D62 D63 D64 D75 C14",
    "D8 D16 D28 D37 D42 D61 D70",
    "L27 L46 D11 D36 D40 D71 D73 D74" ],
  applications: [
    "D72 A4 A12 A18 A19 A44 A45 A51 A58 A59 C12 C23 C24",
    "A5 A22 A23 A40 A60 A61 A62",
    "A10 A24 A63 C20",
    "A2 A6 A14 A25 A27 A29 A46 A47 A52 A53 A54 A55 A64 A65 I45 C11 C15 C21",
    "A3 A26 A28 A41 A50 A56 C34",
    "A11 A30 A42 A66 A67",
    "A35 A71",
    "A34 A49 A68 A69",
    "A9 A36 A70",
    "A7 A31 A48 A75 C5 C25",
    "A8 A73 C9 C26",
    "A32 A43 A72",
    "A13 A37 A76 C6 C28",
    "A33 A74 A82 C27",
    "A16 A39 A78 A79",
    "A15 A38 A77 A81",
    "A17 A80 C16" ],
  integrals: [
    "I7 I8 I9 I28 I31 I32 I49 I56 I60 I61 I62 I63",
    "I4 I6 I10 I11 I13 I14 I15 I27 I29 I30 I43 I50 I52 I54 I57 I58 I59 I64 I65 I78 A1 A20 A21 A57 C2 C7 C8 C10 C22 C29 C30 C31",
    "I1 I2 I21 I22 I47 I48 I53 I55 I69",
    "I3 I5 I23 I24 I25 I26 I33 I34 I39 I41 I42 I44 I66 I67 I68 I70",
    "I16 I17 I20 I35 I37 I46 I72 I73 I75 I77",
    "I18 I19 I36 I38 I74 I76",
    "I12 I40 I71" ],
  series: [
    "S1 S6 S14 S16 S32 S33 S42 S43",
    "S2 S13 S15 S17 S18 S34 S44 S45 S46 S47 S48",
    "S5 S8 S24 S25 S39 S53 S54 S55 S56 C37",
    "S3 S4 S7 S11 S19 S20 S21 S22 S23 S36 S37 S38 S49 S50 S51 S52 S57 S58 S59",
    "S9 S12 S26 S27 S28 S31 S40 S60 S61 S62 S63 S68 C17 C36 C38",
    "S10 S29 S30 S41 S64 S65 S66 S67 S69 C18 C35" ]
};
const LESSON_OF = window.LESSON_OF = {};
for (const tp in IDS) IDS[tp].forEach((s, i) => s.split(" ").forEach(id => { LESSON_OF[id] = [tp, i]; }));

/* up to three lessons: first the ones behind the questions that are still wrong, then the next lesson, then a new topic */
function pickNext(){
  const by = {}, picks = [], took = new Set(), bcOk = !!(progress.series && progress.series.t) || qExam === "BC" && Object.values(progress).some(p => p.t);
  const add = (tp, i, why) => { const k = tp + "/" + i; if (picks.length < 3 && LESSONS[tp] && LESSONS[tp][i] && !took.has(k)) { took.add(k); picks.push({ tp, i, why }); } };
  wrong.forEach(id => { const w = LESSON_OF[id]; if (!w) return; const k = w.join("/"), b = by[k] = by[k] || { tp: w[0], i: w[1], n: 0, all: 0 }; b.n++; b.all += (qstats[id] || [0, 1])[1]; });
  Object.values(by).sort((a, b) => b.n - a.n || b.all - a.all).forEach(b => add(b.tp, b.i, b.n === 1 ? say("You missed 1 question from this lesson", "Энэ хичээлийн 1 асуултад алдсан") : say(`You missed ${b.n} questions from this lesson`, `Энэ хичээлийн ${b.n} асуултад алдсан`)));
  const missed = picks.length, l = loadJSON("pc-last", null), easy = x => bcOk || !x.bc;
  if (l && LESSONS[l.tp]) { const j = LESSONS[l.tp].findIndex((x, j) => j > l.i && easy(x)); if (j > 0) add(l.tp, j, say("The next lesson after your last one", "Сүүлд үзсэнийхээ дараагийн хичээл")); }
  sections.forEach(s => { const p = progress[s.id]; if (!(p && p.t) && (s.id !== "series" || bcOk)) add(s.id, 0, say("You haven’t practiced this topic yet", "Энэ сэдвээр хараахан дасгал хийгээгүй")); });
  return { picks, missed };
}
window.renderNext = () => {
  const box = $("prNext"); if (!box) return;
  const { picks, missed } = pickNext(), any = Object.values(progress).some(p => p && p.t);
  const line = missed ? say("These lessons cover the questions you got wrong. Read one, then try those questions again.", "Эдгээр хичээл таны алдсан асуултуудыг хамарна. Нэгийг нь уншаад, асуултуудаа дахин бодоорой.")
    : any ? say("No missed questions right now. Keep going with one of these.", "Одоогоор алдсан асуулт алга. Эдгээрийн нэгээр үргэлжлүүлээрэй.") : say("Answer a few questions and this page will pick lessons for you. Until then, start here.", "Хэдэн асуултад хариулбал энэ хуудас танд хичээл сонгож өгнө. Түүнээс өмнө эндээс эхлээрэй.");
  const art = p => ART.A[p.tp][p.i], n = wrong.length;
  box.innerHTML = `<div class="nx-t"><h3>${say("What to do next", "Дараа нь юу хийх вэ")}</h3><p>${line}</p></div>
    ${picks.length ? `<div class="q-grid k${picks.length}">${picks.map(p => P3.card(art(p), `${p.tp}/${p.i + 1}`, L(LESSONS[p.tp][p.i].t), p.why)).join("")}</div>` : ""}
    <div class="nx-b">${n ? `<button type="button" class="ls-btn" data-go="again">${n === 1 ? say("Try the question I missed", "Алдсан асуултаа дахин бодох") : say(`Try my ${n} missed questions again`, `Алдсан ${n} асуултаа дахин бодох`)}</button>` : ""}
      ${any ? "" : `<button type="button" class="ls-btn" data-go="test">${say("Take the placement test", "Түвшин тогтоох тест өгөх")}</button>`}</div>`;
  const cs = [...box.querySelectorAll(".q-card")]; cs.forEach((c, i) => P3.dress(c, art(picks[i]))); if (cs.length) P3.lights(cs)(cs[0]);
  const again = box.querySelector("[data-go=again]"), test = box.querySelector("[data-go=test]");
  if (again) again.onclick = () => { qMode = "mistakes"; qState = "setup"; startRound(); location.hash = "practice"; };
  if (test) test.onclick = () => TG.startDiag();
};
if (currentView === "progress") renderNext();
})();
