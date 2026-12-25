// Builds the topic pages (limits.html, mn/limits.html, ...) and sitemap.xml from the lessons inside index.html,
// and the narrower pages (chain-rule.html, mn/chain-rule.html, ...) from tools/guides.mjs.
// After changing a lesson, example, formula or question in index.html, run:  node tools/build-topic-pages.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { GUIDES } from "./guides.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const html = readFileSync(root + "index.html", "utf8");
const SITE = "https://professorcalc.com/";
// Languages the narrower pages are published in. Their Mongolian text in guides.mjs is an unchecked draft;
// once it has been checked, make this ["en", "mn"] and run the script again.
const GUIDE_LANGS = ["en"];

/* ---------- read the content out of index.html ---------- */
function slice(from, to){
  const a = html.indexOf("\n" + from), b = html.indexOf("\n" + to, a);
  if (a < 0 || b < 0) throw new Error(`Can't find "${from}" … "${to}" in index.html`);
  return html.slice(a, b);
}
const code = [
  slice("const STR = {", "let lang ="),
  slice("const v = s =>", "let lvl ="),
  slice("const y = v(\"y\")", "const quiz ="),
  slice("const WX = {", "const wxShown"),
  html.slice(html.indexOf("\nQ.push(", html.indexOf("\nconst wxShown")), html.indexOf("\nconst CALC_NOTE")),
  slice("const P2 =", "function renderLessons"),
  "({ STR, sections, F, Q, DIFF, WX, LESSONS, fx })"
].join("\n");
const { STR, sections, F, Q, DIFF, WX, LESSONS, fx } = vm.runInNewContext(code);

/* ---------- text that exists only on these pages ---------- */
const PAGE = {
  limits: {
    en: { title: "AP Calculus Limits and Continuity: Lessons, Examples, Practice", h1: "Limits and continuity",
      desc: "Learn limits and continuity for AP Calculus AB and BC: evaluating limits, limits at infinity, continuity, the IVT and the Squeeze Theorem, with worked examples and practice.",
      lede: "A limit tells you what value a function is heading toward. This page covers AP Unit 1: finding limits with algebra, limits at infinity, continuity, and the Intermediate Value and Squeeze Theorems.",
      fig: "The function isn’t defined at x = 1, but from both sides the graph heads to 2. So the limit is 2." },
    mn: { title: "Хязгаар ба тасралтгүй чанар: AP Calculus хичээл, жишээ, дасгал",
      desc: "AP Calculus AB, BC-ийн хязгаар ба тасралтгүй чанарын үнэгүй хичээл монгол хэлээр: томьёо, алхам алхмаар бодсон жишээ, хариутай дасгал.",
      fig: "Функц x = 1 дээр тодорхойлогдоогүй ч хоёр талаас график 2 руу ойртож байна. Тиймээс хязгаар нь 2." } },
  derivatives: {
    en: { title: "AP Calculus Derivatives: Rules, Worked Examples, Practice", h1: "Derivatives",
      desc: "Learn derivatives for AP Calculus AB and BC: the limit definition, product, quotient and chain rules, implicit differentiation and inverse functions, with worked examples and practice.",
      lede: "A derivative is the slope of a curve at one point, or how fast something is changing right now. This page covers AP Units 2 and 3, plus L’Hôpital’s rule: the definition, every rule you need, and implicit differentiation.",
      fig: "The derivative at a point is the slope of the tangent line there. For f(x) = x², the slope at x = 1 is 2." },
    mn: { title: "Уламжлал: AP Calculus дүрэм, жишээ, дасгал",
      desc: "AP Calculus AB, BC-ийн уламжлалын үнэгүй хичээл монгол хэлээр: үржвэр, ноогдвор, гинжин дүрэм, далд уламжлал, алхам алхмаар бодсон жишээ, хариутай дасгал.",
      fig: "Цэг дээрх уламжлал нь тэр цэгийн шүргэгч шулууны налалт. f(x) = x² функцийн x = 1 дээрх налалт 2." } },
  integrals: {
    en: { title: "AP Calculus Integrals: FTC, u-Substitution, Examples, Practice", h1: "Integrals",
      desc: "Learn integrals for AP Calculus AB and BC: Riemann sums, the Fundamental Theorem of Calculus, u-substitution and BC integration techniques, with worked examples and practice.",
      lede: "An integral adds up a quantity as it changes, which on a graph is the area under a curve. This page covers AP Unit 6: Riemann sums, the Fundamental Theorem of Calculus, u-substitution, and the extra techniques for BC.",
      fig: "Rectangles estimate the area under a curve. As they get thinner, their total approaches the integral." },
    mn: { title: "Интеграл: AP Calculus үндсэн теорем, орлуулга, жишээ, дасгал",
      desc: "AP Calculus AB, BC-ийн интегралын үнэгүй хичээл монгол хэлээр: Риманы нийлбэр, үндсэн теорем, u-орлуулга, алхам алхмаар бодсон жишээ, хариутай дасгал.",
      fig: "Тэгш өнцөгтүүд муруйн доорх талбайг ойролцоолно. Нимгэн болох тусам нийлбэр нь интегралд ойртоно." } },
  applications: {
    en: { title: "Applications of Derivatives and Integrals for AP Calculus", h1: "Applications of derivatives and integrals",
      desc: "Related rates, optimization, motion, differential equations, area and volume for AP Calculus AB and BC, with step-by-step worked examples and practice questions.",
      lede: "This is where derivatives and integrals answer real questions: how fast, how big, how far. It covers related rates, optimization, motion, differential equations, area and volume.",
      fig: "The area between two curves is the integral of the top function minus the bottom one." },
    mn: { title: "Уламжлал ба интегралын хэрэглээ: AP Calculus хичээл, дасгал",
      desc: "AP Calculus AB, BC-ийн хэрэглээний үнэгүй хичээл монгол хэлээр: холбоот хурд, оновчлол, хөдөлгөөн, дифференциал тэгшитгэл, талбай, эзлэхүүн, жишээ, дасгал.",
      fig: "Хоёр муруйн хоорондох талбай нь дээд функцээс доод функцийг хассаны интеграл." } },
  series: {
    en: { title: "AP Calculus BC Series, Parametric and Polar: Lessons, Practice", h1: "Series, parametric and polar",
      desc: "Learn the AP Calculus BC topics: convergence tests, power and Taylor series, error bounds, parametric equations and polar area, with worked examples and practice.",
      lede: "These topics only appear on the BC exam. Learn when an infinite sum has a finite answer, how Taylor series copy a function, and how to do calculus with parametric and polar curves.",
      fig: "Two terms of the Taylor series, x − x³/6, already follow sin x closely near 0." },
    mn: { title: "Цуваа, параметр ба туйлын координат: AP Calculus BC хичээл",
      desc: "AP Calculus BC-ийн үнэгүй хичээл монгол хэлээр: нийлэх шалгуур, Тейлорын цуваа, алдааны хязгаар, параметрт ба туйлын муруй, жишээ, хариутай дасгал.",
      fig: "Тейлорын цувааны хоёр гишүүн x − x³/6 нь 0-ийн орчимд sin x-ийг бараг дагаж байна." } }
};
const UI = {
  en: { toc: "On this page", start: "Study this topic interactively", formulas: "All formulas", check: "Check your answer", ans: "Answer:", other: "Other topics",
    more: "More practice", moreD: "The full site has more questions on this topic, a graph you can drag, and free-response problems with scoring guides. It’s free, and you don’t need an account to start.",
    home: "Home", deeper: "One idea at a time", more1: "More on this:", steps: "How to do it", mist: "Common mistakes", wrong: "Wrong", right: "Right", exam: "On the AP exam", rel: "Related pages" },
  mn: { toc: "Энэ хуудсанд", start: "Энэ сэдвийг интерактивээр үзэх", formulas: "Бүх томьёо", check: "Хариугаа шалгах", ans: "Хариу:", other: "Бусад сэдэв",
    more: "Нэмэлт дасгал", moreD: "Үндсэн сайт дээр энэ сэдвийн илүү олон асуулт, чирж болдог график, үнэлгээний удирдамжтай нээлттэй асуултууд бий. Үнэгүй бөгөөд эхлэхэд бүртгэл хэрэггүй.",
    home: "Нүүр", deeper: "Нэг санааг дэлгэрэнгүй", more1: "Дэлгэрэнгүй:", steps: "Хэрхэн бодох вэ", mist: "Түгээмэл алдаа", wrong: "Буруу", right: "Зөв", exam: "AP шалгалт дээр", rel: "Холбоотой хуудсууд" }
};

/* ---------- figures ---------- */
const W = 560, H = 300;
function fig(id, alt){
  const box = { limits: [-1.5, 3.5, -1, 4.2], derivatives: [-2.2, 2.6, -1.4, 4.6], integrals: [-.4, 4.4, -.5, 4.2], applications: [-.8, 2.8, -.8, 4.6], series: [-4.4, 4.4, -2.1, 2.1] }[id];
  const X = x => +((x - box[0]) / (box[1] - box[0]) * W).toFixed(1), Y = y => +(H - (y - box[2]) / (box[3] - box[2]) * H).toFixed(1);
  const path = (f, a, b) => { let d = ""; for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; d += (i ? "L" : "M") + X(x) + " " + Y(f(x)); } return d; };
  const line = (f, a, b, c, extra = "") => `<path d="${path(f, a, b)}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" ${extra}/>`;
  const seg = (x1, y1, x2, y2, extra = "") => `<path d="M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}" fill="none" stroke="#7083BD" stroke-width="1.5" ${extra}/>`;
  const txt = (x, y, s, c = "#A9B3D0") => `<text x="${X(x)}" y="${Y(y)}" fill="${c}" font-family="STIX Two Text,Times New Roman,serif" font-style="italic" font-size="19">${s}</text>`;
  const INK = "#F3ECDD", PEN = "#F4604E", DASH = 'stroke-dasharray="6 6"';
  let s = seg(box[0], 0, box[1], 0) + seg(0, box[2], 0, box[3]);
  if (id === "limits") s += seg(1, 0, 1, 2, DASH) + seg(0, 2, 1, 2, DASH) + line(x => x + 1, -1.4, 3.1, INK) + `<circle cx="${X(1)}" cy="${Y(2)}" r="7" fill="#0D1637" stroke="${PEN}" stroke-width="3"/>` + txt(.94, -.45, "1") + txt(-.22, 1.9, "2") + txt(1.75, 1.95, "y = (x² − 1)/(x − 1)");
  if (id === "derivatives") s += line(x => x * x, -2.05, 2.1, INK) + line(x => 2 * x - 1, -.1, 2.5, PEN) + `<circle cx="${X(1)}" cy="${Y(1)}" r="7" fill="${PEN}"/>` + txt(-1.75, 3.7, "y = x²", INK) + txt(1.35, .95, "f′(1) = 2", PEN);
  if (id === "integrals") { const f = x => .25 * x * x + .4; for (let i = 0; i < 8; i++) { const x = i * .5, h = f(x + .25); s += `<rect x="${X(x)}" y="${Y(h)}" width="${+(X(.5) - X(0)).toFixed(1)}" height="${+(Y(0) - Y(h)).toFixed(1)}" fill="rgba(201,162,90,.35)" stroke="#C9A25A" stroke-width="1.5"/>`; } s += line(f, -.3, 3.85, INK) + txt(2.1, 2.7, "y = f(x)", INK); }
  if (id === "applications") { const hi = x => 2 * x, lo = x => x * x; s += `<path d="${path(hi, 0, 2)}${path(lo, 2, 0).replace("M", "L")}Z" fill="rgba(226,197,140,.3)"/>` + line(hi, -.3, 2.25, PEN) + line(lo, -.7, 2.1, INK) + txt(.45, 2.3, "y = 2x", PEN) + txt(1.75, 1.9, "y = x²", INK); }
  if (id === "series") s += line(x => Math.sin(x), -4.3, 4.3, INK) + line(x => x - x ** 3 / 6, -3.05, 3.05, PEN, 'stroke-dasharray="9 7"') + txt(3.0, .55, "sin x", INK) + txt(-2.75, 1.5, "x − x³/6", PEN);
  return `<figure class="card fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(alt)}">${s}</svg><figcaption>${esc(alt)}</figcaption></figure>`;
}

/* ---------- pages ---------- */
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Links leave out .html: GitHub Pages opens limits.html at /limits.
const url = (id, lang) => SITE + (lang === "mn" ? "mn/" : "") + id;
function pickQuestions(id){
  const level = q => q.d || DIFF[q.id] || 2, all = Q.filter(q => q.tp === id && !q.calc);
  return [1, 2, 3].flatMap(d => all.filter(q => level(q) === d).slice(0, 2));
}
function shell({ id, lang, langs = ["en", "mn"], title, desc, ld, body, headEnd = "", from = "Generated from index.html by tools/build-topic-pages.mjs. Change the lessons there, then run that script." }){
  const U = UI[lang], up = lang === "mn" ? "../" : "./", other = lang === "mn" ? "en" : "mn";
  const otherHref = lang === "mn" ? `../${id}` : `mn/${id}`;
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- ${from} -->
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url(id, lang)}">
${langs.length > 1 ? `<link rel="alternate" hreflang="en" href="${url(id, "en")}">
<link rel="alternate" hreflang="mn" href="${url(id, "mn")}">
<link rel="alternate" hreflang="x-default" href="${url(id, "en")}">
` : ""}<meta property="og:type" content="article">
<meta property="og:site_name" content="Professor Calc">
<meta property="og:url" content="${url(id, lang)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Professor Calc, AP Calculus AB and BC. The logo next to a 3D curve with colored bars under it.">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#070D24">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=STIX+Two+Text:ital,wght@0,400;0,600;1,400;1,600&family=Onest:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${up}fonts/science.css">
<link rel="stylesheet" href="${up}topics.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
${headEnd}</head>
<body>
<header class="bar">
  <a class="brand" href="${up}">∂ Professor Calc</a>
  <nav><a href="${up}">${U.home}</a>${langs.length > 1 ? `<a href="${otherHref}" lang="${other}" hreflang="${other}" data-lang="${other}">${other === "mn" ? "Монгол" : "English"}</a>` : ""}</nav>
</header>
<main>
${body}
</main>
<footer><p class="sig">${STR[lang].sig}</p><p>${STR[lang].footSrc}</p><p><a href="${up}#privacy">${STR[lang].privTitle}</a> · <a href="${up}#cookies">${STR[lang].ckTitle}</a> · <a href="${up}#delete-data">${STR[lang].delTitle}</a></p></footer>
<script>
// old links end in .html: show the short address
if (location.hostname === "professorcalc.com" && /\\.html$/.test(location.pathname)) history.replaceState(null, "", location.pathname.slice(0, -5) + location.search + location.hash);
// hide the placement test line once it has been taken
try { if (JSON.parse(localStorage.getItem("pc-diag") || "null")) document.getElementById("place").hidden = true; } catch (e) {}
// open the main site in the language of this page
document.querySelectorAll("a[href^='${up}']").forEach(function(a){ a.addEventListener("click", function(){ try { localStorage.setItem("tangent-lang", "${lang}"); } catch (e) {} }); });
</script>
</body>
</html>
`;
}

function page(id, lang){
  const P = { ...PAGE[id].en, ...PAGE[id][lang] }, U = UI[lang], sec = sections.find(s => s.id === id);
  const guides = GUIDE_LANGS.includes(lang) ? GUIDES : [];
  const L = o => o == null ? "" : typeof o === "string" ? o : o[lang] ?? o.en;
  const t = (k, vars = {}) => Object.entries(vars).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), STR[lang][k]);
  const h1 = lang === "en" ? P.h1 : L(sec.name), lede = lang === "en" ? P.lede : L(sec.note);
  const up = lang === "mn" ? "../" : "./", app = `${up}#${id}`;
  const tag = bc => bc ? '<span class="tag">BC</span>' : "";
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "LearningResource", name: h1, description: P.desc, url: url(id, lang), inLanguage: lang, isAccessibleForFree: true, learningResourceType: "Lesson", educationalLevel: "High school",
      about: { "@type": "Thing", name: "AP Calculus" }, license: "https://creativecommons.org/licenses/by-nc-sa/4.0/", isPartOf: { "@id": SITE + "#website" }, author: { "@id": SITE + "#anar" }, publisher: { "@id": SITE + "#org" } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Professor Calc", item: SITE }, { "@type": "ListItem", position: 2, name: h1, item: url(id, lang) }] }] };

  const lessons = LESSONS[id].map((ls, i) => { const [vol, ch] = ls.r.split("·"); return `
  <article class="card" id="lesson-${i + 1}">
    <p class="unit">${t("apUnit", { n: ls.u })}${tag(ls.bc)}</p>
    <h3>${esc(L(ls.t))}</h3>
    <p>${fx(L(ls.idea))}</p>
    <h4>${t("lHow")}</h4>
    <ol class="steps">${ls.steps.map(s => `<li>${fx(L(s))}</li>`).join("")}</ol>
    <div class="ex"><p class="lbl">${t("lExample")}</p><div class="m">${L(ls.ex.q)}</div><div class="m">→ ${fx(L(ls.ex.a))}</div></div>
    <p class="warn"><b>${t("lWatch")}</b> ${fx(L(ls.warn))}</p>
    <p class="n"><a href="https://openstax.org/details/books/calculus-volume-${vol}" rel="noopener">${t("lRead", { v: vol, s: ch })}</a></p>${guides.filter(g => g.parent === id && g.lesson === i + 1).map(g => `
    <p class="n"><b>${U.more1}</b> <a href="${g.id}">${esc(pick(g.name, lang))}</a></p>`).join("")}
  </article>`; }).join("");

  const worked = (WX[id] || []).map((ex, i) => `
  <article class="card">
    <h3>${t("wxEx", { i: i + 1 })}</h3>
    <div class="m">${L(ex.q)}</div>
    <ol class="steps">${ex.s.map(s => `<li><div class="m">${L(s[0])}</div><div class="n">${fx(L(s[1]))}</div></li>`).join("")}</ol>
  </article>`).join("");

  const formulas = F.filter(r => r[0] === id).map(r => `<li><div class="m">${L(r[3])}</div><div><b>${esc(L(r[2]))}${tag(r[1] === "BC")}</b>${L(r[4]) ? `<span class="n">${fx(L(r[4]))}</span>` : ""}</div></li>`).join("\n    ");

  const practice = pickQuestions(id).map(q => `
    <div class="q"><div class="m">${L(q.q)}</div><ol>${q.o.map(o => `<li>${L(o)}</li>`).join("")}</ol>
      <details><summary>${U.check}</summary><p><span class="ans">${U.ans} ${"ABCDE"[q.a]}.</span> ${fx(L(q.e))}</p></details></div>`).join("");

  return shell({ id, lang, title: P.title, desc: P.desc, ld, body: `  <div class="head">
    <h1>${esc(h1)}</h1>
    <p class="lede">${esc(lede)}</p>
    <div class="btns"><a class="btn" href="${app}">${U.start}</a><a class="btn ghost" href="#practice">${t("tPractice")}</a></div>
    <p class="place" id="place">${t("placeLine")} <a href="${up}#placement">${t("placeB")}</a></p>
  </div>
  <nav class="card toc" aria-labelledby="toc-h">
    <h2 id="toc-h">${U.toc}</h2>
    <ol>${LESSONS[id].map((ls, i) => `<li><a href="#lesson-${i + 1}">${esc(L(ls.t))}</a></li>`).join("")}<li><a href="#examples">${t("tWorked")}</a></li><li><a href="#formulas">${t("tKey")}</a></li><li><a href="#practice">${t("tPractice")}</a></li></ol>
  </nav>
  ${fig(id, P.fig)}
  <h2 class="out" id="lessons">${t("tLessons")}</h2>${lessons}
  <h2 class="out" id="examples">${t("tWorked")}</h2>${worked}
  <h2 class="out" id="formulas">${t("tKey")}</h2>
  <div class="card"><ul class="formulas">
    ${formulas}
  </ul></div>
  <h2 class="out" id="practice">${t("tPractice")}</h2>
  <div class="card">${practice}
  </div>
  <div class="card"><h2>${U.more}</h2><p>${U.moreD}</p><div class="btns"><a class="btn" href="${app}">${U.start}</a><a class="btn ghost" href="${up}#formulas">${U.formulas}</a></div></div>
${guides.length ? `  <h2 class="out">${U.deeper}</h2>
  <ul class="others">${guides.filter(g => g.parent === id || g.also === id).map(g => guideLink(g, lang)).join("")}</ul>
` : ""}  <h2 class="out">${U.other}</h2>
  <ul class="others">${sections.filter(s => s.id !== id).map(s => `<li><a href="${s.id}"><b>${esc(L(s.short))}</b><span>${esc(L(s.note))}</span></a></li>`).join("")}</ul>` });
}

/* ---------- the narrower pages ---------- */
const pick = (o, lang) => Array.isArray(o) ? o[lang === "mn" ? 1 : 0] : o;
const FN = new Set(["sin", "cos", "tan", "sec", "csc", "cot", "ln", "lim"]);
function group(s, i){ // s[i] is "{": returns [inside, index after "}"]
  if (s[i] !== "{") throw new Error(`Expected { at ${i} in: ${s}`);
  let depth = 0;
  for (let k = i; k < s.length; k++) { if (s[k] === "{") depth++; else if (s[k] === "}" && --depth === 0) return [s.slice(i + 1, k), k + 1]; }
  throw new Error(`Missing } in: ${s}`);
}
function math(s){
  let out = "", i = 0;
  const arg = () => { const [g, n] = group(s, i); i = n; return g; };
  while (i < s.length) {
    const c = s[i];
    if (c === "\\") {
      const name = s[i + 1]; i += 2;
      if (name === "f") { const n = arg(), d = arg(); out += `<span class="fr"><span>${math(n)}</span><span>${math(d)}</span></span>`; }
      else if (name === "r") out += `√<span class="rt">${math(arg())}</span>`;
      else if (name === "L") out += `<span class="lim">lim<span>${math(arg())}</span></span>`;
      else if (name === "i") out += '<span class="int"><span class="sym">∫</span></span>';
      else if (name === "I") { const lo = arg(), hi = arg(); out += `<span class="int"><span class="sym">∫</span><span class="bd"><span>${math(hi)}</span><span>${math(lo)}</span></span></span>`; }
      else if (name === "S") { const lo = arg(), hi = arg(); out += `<span class="sum"><small>${math(hi)}</small><span class="s">Σ</span><small>${math(lo)}</small></span>`; }
      else if (name === "t") out += esc(arg());
      else throw new Error(`Unknown \\${name} in: ${s}`);
    } else if (c === "^" || c === "_") {
      i++; const tag = c === "^" ? "sup" : "sub";
      if (s[i] === "{") out += `<${tag}>${math(arg())}</${tag}>`; else out += `<${tag}>${math(s[i++])}</${tag}>`;
    } else if (/[A-Za-z]/.test(c)) {
      const w = s.slice(i).match(/^[A-Za-z]+/)[0]; i += w.length;
      out += FN.has(w) ? w + (/^ ?[A-Za-zθ0-9\\]/.test(s.slice(i)) ? " " : "") : `<span class="v">${w}</span>`;
      if (FN.has(w) && s[i] === " ") i++;
    } else if (c === " " && s[i + 1] === " ") { out += "&emsp;"; while (s[i] === " ") i++; }
    else { out += esc(c); i++; }
  }
  return out;
}
// prose with $math$ in it
function rich(s){
  const parts = s.split("$");
  if (parts.length % 2 === 0) throw new Error(`Unpaired $ in: ${s}`);
  return parts.map((p, i) => i % 2 ? `<span class="im">${math(p)}</span>` : esc(p)).join("");
}
const guideLink = (g, lang) => `<li><a href="${g.id}"><b>${esc(pick(g.name, lang))}${g.bc ? '<i class="tag">BC</i>' : ""}</b><span>${esc(pick(g.hook, lang))}</span></a></li>`;

function guideFig(id){
  const INK = "#F3ECDD", PEN = "#F4604E", GREY = "#7083BD", NOTE = "#A9B3D0", GOLD = "#E2C58C", FILL = "rgba(226,197,140,.22)", DOTS = 'stroke-width="5" stroke-dasharray="0 8.5"', DASH = 'stroke-dasharray="6 6"';
  const n = v => +v.toFixed(1);
  // a set of axes: box in graph units, drawn inside the pixel rectangle px
  const plot = (box, px = [0, 0, W, H]) => {
    const X = x => n(px[0] + (x - box[0]) / (box[1] - box[0]) * px[2]), Y = y => n(px[1] + px[3] - (y - box[2]) / (box[3] - box[2]) * px[3]);
    const param = (f, a, b, k = 90) => Array.from({ length: k + 1 }, (_, i) => { const [x, y] = f(a + (b - a) * i / k); return (i ? "L" : "M") + X(x) + " " + Y(y); }).join("");
    return { X, Y, param,
      axes: `<path d="M${X(box[0])} ${Y(0)}L${X(box[1])} ${Y(0)}M${X(0)} ${Y(box[2])}L${X(0)} ${Y(box[3])}" fill="none" stroke="${GREY}" stroke-width="1.5"/>`,
      line: (f, a, b, c, extra = "") => `<path d="${param(x => [x, f(x)], a, b)}" fill="none" stroke="${c}" ${DOTS} stroke-linecap="round" ${extra}/>`,
      area: (hi, lo, a, b) => `<path d="${param(x => [x, hi(x)], a, b)}${param(x => [x, lo(x)], b, a).replace("M", "L")}Z" fill="${FILL}"/>`,
      seg: (x1, y1, x2, y2, c = GREY, extra = "", w = 1.5) => `<path d="M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`,
      dot: (x, y, c = PEN, r = 6) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="${c}"/>`,
      txt: (x, y, s, c = NOTE, anchor = "start") => text(X(x), Y(y), s, c, anchor) };
  };
  const text = (x, y, s, c = NOTE, anchor = "middle", size = 19) => `<text x="${n(x)}" y="${n(y)}" fill="${c}" text-anchor="${anchor}" font-family="STIX Two Text,Times New Roman,serif" font-style="italic" font-size="${size}">${s}</text>`;
  let s = "";
  if (id === "chain-rule") {
    [["x", "", 70], ["u", "3x² + 1", 280], ["y", "u⁵", 490]].forEach(([v, d, x]) => { s += `<circle cx="${x}" cy="160" r="46" fill="#18244F" stroke="${INK}" stroke-width="3"/>` + text(x, d ? 156 : 168, v, INK, "middle", 28) + (d ? text(x, 182, d, NOTE, "middle", 18) : ""); });
    [[122, 228, "× 6x"], [332, 438, "× 5u⁴"]].forEach(([a, b, l]) => { s += `<path d="M${a} 160L${b} 160M${b - 12} 152L${b} 160L${b - 12} 168" fill="none" stroke="${PEN}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` + text((a + b) / 2, 142, l, PEN, "middle", 22); });
    s += `<path d="M70 226C70 280 490 280 490 226" fill="none" stroke="${GOLD}" stroke-width="3"/>` + text(280, 252, "5u⁴ · 6x", INK, "middle", 22);
  }
  if (id === "implicit-differentiation") {
    const p = plot([-5.04, 5.04, -2.7, 2.7]);
    s = p.axes + `<path d="${p.param(t => { const a = Math.sqrt(3) * Math.cos(t), b = Math.sin(t); return [a + b, a - b]; }, 0, 2 * Math.PI, 120)}Z" fill="none" stroke="${INK}" ${DOTS} stroke-linecap="round"/>`
      + p.seg(-.6, 2, 2.6, 2, PEN, "", 3) + p.seg(-2.6, -2, .6, -2, PEN, "", 3) + p.dot(1, 2) + p.dot(-1, -2)
      + p.txt(1.15, 2.2, "(1, 2)", PEN) + p.txt(-1.15, -2.5, "(−1, −2)", PEN, "end") + p.txt(2.1, .5, "x² − xy + y² = 3", INK);
  }
  if (id === "lhopitals-rule") {
    const p = plot([-.5, 3.2, -1.3, 1.75]);
    s = p.axes + p.line(x => x - 1, -.2, 2.6, PEN) + p.line(Math.log, .29, 3.1, INK) + p.dot(1, 0, INK) + p.txt(1.02, -.24, "1") + p.txt(1.75, 1.2, "x − 1", PEN, "end") + p.txt(2.55, .68, "ln x", INK);
  }
  if (id === "related-rates") {
    const cx = 250, top = 40, bot = 275, R = 118, w = 135, r = R * (bot - w) / (bot - top);
    s = `<path d="M${n(cx - r)} ${w}L${cx} ${bot}L${n(cx + r)} ${w}Z" fill="${FILL}"/><ellipse cx="${cx}" cy="${w}" rx="${n(r)}" ry="13" fill="#4A4A55" stroke="${GOLD}" stroke-width="2"/>`
      + `<ellipse cx="${cx}" cy="${top}" rx="${R}" ry="20" fill="none" stroke="${INK}" stroke-width="3"/><path d="M${cx - R} ${top}L${cx} ${bot}L${cx + R} ${top}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`
      + `<path d="M${cx} ${w}L${n(cx + r)} ${w}" stroke="${PEN}" stroke-width="3"/><path d="M${cx} ${w}L${cx} ${bot}" stroke="${PEN}" stroke-width="2" ${DASH}/>`
      + text(cx + r / 2, w - 17, "r", PEN) + text(cx - 14, 205, "h", PEN) + `<path d="M${cx} ${top}L${cx + R} ${top}" stroke="${GREY}" stroke-width="1.5" ${DASH}/>` + text(cx + R / 2, top + 15, "5", NOTE, "middle", 17)
      + `<path d="M400 ${top}L400 ${bot}M392 ${top}L408 ${top}M392 ${bot}L408 ${bot}" stroke="${GREY}" stroke-width="1.5"/>` + text(422, 163, "10", NOTE);
  }
  if (id === "optimization") {
    const p = plot([-1, 7.4, -22, 152]), V = x => x * (12 - 2 * x) ** 2;
    s = p.axes + p.seg(2, 0, 2, 128, GREY, DASH) + p.seg(.9, 128, 3.1, 128, PEN, "", 3) + p.line(V, 0, 6, INK) + p.dot(2, 128) + p.dot(0, 0, INK, 5) + p.dot(6, 0, INK, 5)
      + p.txt(2, -15, "2", NOTE, "middle") + p.txt(6, -15, "6", NOTE, "middle") + p.txt(3.25, 128, "V(2) = 128", PEN) + p.txt(4.1, 72, "V = x(12 − 2x)²", INK);
  }
  if (id === "u-substitution") {
    const l = plot([-.3, 2.3, -.18, 1.25], [0, 20, 250, 260]), r = plot([-.4, 5.6, -.18, 1.25], [300, 20, 260, 260]), f = x => 2 * x / (x * x + 1), g = u => 1 / u;
    s = l.area(f, () => 0, 0, 2) + l.axes + l.line(f, 0, 2.2, INK) + l.txt(2, -.13, "2", NOTE, "middle") + l.txt(.12, -.13, "0") + l.txt(.75, .4, "ln 5", PEN) + l.txt(1.05, 1.1, "2x/(x² + 1)", INK)
      + r.area(g, () => 0, 1, 5) + r.axes + r.line(g, .82, 5.5, INK) + r.txt(1, -.13, "1", NOTE, "middle") + r.txt(5, -.13, "5", NOTE, "middle") + r.txt(1.35, .22, "ln 5", PEN) + r.txt(1.6, .8, "1/u", INK)
      + text(276, 140, "=", PEN, "middle", 30);
  }
  if (id === "disk-washer-method") {
    const p = plot([-.15, 1.2, -.14, 1.15], [10, 10, 270, 280]), hi = x => x, lo = x => x * x;
    s = p.area(hi, lo, 0, 1) + p.axes + p.line(hi, 0, 1.08, PEN) + p.line(lo, 0, 1.05, INK) + p.seg(.6, .36, .6, .6, INK, "", 7) + p.seg(.6, 0, .6, .36, GREY, DASH) + p.txt(.3, .55, "y = x", PEN, "middle") + p.txt(.76, .36, "y = x²", INK) + p.txt(.6, -.11, "x", NOTE, "middle");
    s += `<path d="M320 150L346 150M338 143L346 150L338 157" fill="none" stroke="${GREY}" stroke-width="2.5"/>`;
    const cx = 455, cy = 150, Ro = 92, ri = 55;
    s += `<path fill-rule="evenodd" d="M${cx - Ro} ${cy}a${Ro} ${Ro} 0 1 0 ${2 * Ro} 0a${Ro} ${Ro} 0 1 0 ${-2 * Ro} 0ZM${cx - ri} ${cy}a${ri} ${ri} 0 1 0 ${2 * ri} 0a${ri} ${ri} 0 1 0 ${-2 * ri} 0Z" fill="${FILL}" stroke="${INK}" stroke-width="2.5"/>`
      + `<path d="M${cx} ${cy}L${cx} ${cy - Ro}" stroke="${PEN}" stroke-width="3"/><path d="M${cx} ${cy}L${cx + ri} ${cy}" stroke="${INK}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="${INK}"/>` + text(cx - 14, cy - 22, "R", PEN) + text(cx + 28, cy + 21, "r", INK);
  }
  if (id === "convergence-tests") {
    const p = plot([-1.2, 21, -.45, 4.1]); let a = 0, b = 0; s = p.axes + p.seg(0, Math.PI ** 2 / 6, 20.5, Math.PI ** 2 / 6, GOLD, DASH, 2.5);
    for (let k = 1; k <= 20; k++) { a += 1 / k; b += 1 / k ** 2; s += p.dot(k, a, PEN, 5) + p.dot(k, b, INK, 5); }
    s += p.txt(9, 3.35, "Σ 1/n", PEN, "end") + p.txt(12, 1.1, "Σ 1/n²", INK) + p.txt(20, -.36, "n = 20", NOTE, "end");
  }
  const box = id === "chain-rule" ? "0 90 560 195" : `0 0 ${W} ${H}`;
  return `<svg viewBox="${box}">${s}</svg>`;
}

function guide(g, lang){
  const L = o => pick(o, lang), U = UI[lang], S = STR[lang], up = lang === "mn" ? "../" : "./", app = `${up}#${g.parent}`;
  const sec = sections.find(s => s.id === g.parent), secName = typeof sec.name === "string" ? sec.name : sec.name[lang] ?? sec.name.en;
  const name = L(g.name);
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "LearningResource", name, description: L(g.desc), url: url(g.id, lang), inLanguage: lang, isAccessibleForFree: true, learningResourceType: "Lesson", educationalLevel: "High school",
      about: { "@type": "Thing", name: g.name[0] }, license: "https://creativecommons.org/licenses/by-nc-sa/4.0/", isPartOf: { "@id": SITE + "#website" }, author: { "@id": SITE + "#anar" }, publisher: { "@id": SITE + "#org" } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Professor Calc", item: SITE }, { "@type": "ListItem", position: 2, name: secName, item: url(g.parent, lang) }, { "@type": "ListItem", position: 3, name, item: url(g.id, lang) }] }] };
  const wide = o => rich(L(o));
  const deckUI = lang === "mn"
    ? { parts: ["Гол санаа", "Жишээ", "Анхаар", "Түргэн шалгалт"], back: "Буцах", next: "Дараах", step: "Дараагийн алхам", yes: "Зөв.", no: "Арай биш.", score: "{m} асуултаас {n}-д нь зөв хариуллаа." }
    : { parts: ["The idea", "Examples", "Watch out", "Quick check"], back: "Back", next: "Next", step: "Show the next step", yes: "Yes.", no: "Not quite.", score: "You got {n} of {m} right." };
  const unit = S.apUnit.replaceAll("{n}", g.unit) + (g.bc ? " · BC" : ""), hand = x => `<p class="hand">${x}</p>`;
  const card = (part, inner, cls = "", attrs = "") => `\n    <article class="cd${cls}" data-part="${part}"${attrs}>${inner}</article>`;
  const table = `<div class="scroll"><table${g.table.phone ? ` class="${g.table.phone}"` : ""}><thead><tr>${g.table.head.map(h => `<th scope="col">${wide(h)}</th>`).join("")}</tr></thead><tbody>${g.table.rows.map(r => `<tr>${r.map((c, i) => `<td data-h="${esc(L(g.table.head[i]).replaceAll("$", ""))}">${wide(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const cards = [
    card(0, `<div class="gp" role="img" aria-label="${esc(L(g.fig))}">${guideFig(g.id)}</div><div class="in">${hand(unit)}<h2>${esc(L(g.line))}</h2></div>`, " hook now"),
    card(0, `<div class="in">${hand(deckUI.parts[0])}<div class="m big">${rich(lang === "mn" && g.ruleMn || g.rule[0])}</div><p>${wide(g.rule[1])}</p></div>`),
    card(0, `<div class="in"><h2>${U.steps}</h2><ol>${g.steps.map(x => `<li>${wide(x)}</li>`).join("")}</ol></div>`),
    card(0, `<div class="in"><h2>${esc(L(g.table.h))}</h2>${table}</div>`),
    ...g.examples.map((x, i) => card(1, `${g.pics ? `<div class="gp small" data-ex="${i}" aria-hidden="true"></div>` : ""}<div class="in">${hand(`${i + 1}. ${esc(L(x.t))}`)}<h2 class="ask">${wide(x.q)}</h2><ol class="work">${x.s.map(([m, why, mMn]) => `<li><div class="m">${rich(lang === "mn" && mMn || m)}</div><div class="n">${wide(why)}</div></li>`).join("")}</ol></div>`, "", ` id="example-${i + 1}"`)),
    ...g.mistakes.map(([bad, good, why]) => card(2, `<div class="in">${hand(U.mist)}<p class="lbl">${U.wrong}</p><div class="m big bad">${wide(bad)}</div><p class="lbl">${U.right}</p><div class="m big">${wide(good)}</div><p>${wide(why)}</p></div>`, " trap")),
    card(2, `<div class="in"><h2>${U.exam}</h2><ul>${g.exam.map(x => `<li>${wide(x)}</li>`).join("")}</ul></div>`),
    ...g.practice.map((q, i) => card(3, `<div class="in">${hand(`${deckUI.parts[3]} ${i + 1}`)}<div class="m">${wide(q.q)}</div><ol class="abc">${q.o.map(o => `<li>${wide(o)}</li>`).join("")}</ol><details><summary>${U.check}</summary><p><span class="ans">${U.ans} ${"ABCD"[q.a]}.</span> <span class="why">${wide(q.e)}</span></p></details></div>`, "", ` id="question-${i + 1}" data-a="${q.a}"`)),
    card(3, `<div class="in"><h2 class="score">${U.more}</h2><p>${U.moreD}</p><div class="btns"><a class="btn" href="${app}">${U.start}</a>${g.related.slice(0, 1).map(r => GUIDES.find(x => x.id === r)).map(x => `<a class="btn ghost" href="${x.id}">${esc(L(x.name))}</a>`).join("")}</div></div>`)
  ].join("");
  const body = `  <div class="head">
    <p class="crumbs"><a href="${up}">${U.home}</a> › <a href="${g.parent}">${esc(secName)}</a> › ${esc(name)}</p>
    <h1>${esc(name)}</h1>
    <p class="lede">${wide(g.lede)}</p>
  </div>
  <section class="deck" data-id="${g.id}" data-ui="${esc(JSON.stringify(deckUI))}">${cards}
  </section>
  <h2 class="out">${U.rel}</h2>
  <ul class="others">${g.related.map(r => guideLink(GUIDES.find(x => x.id === r), lang)).join("")}</ul>
  <script src="${up}guide-cards.js"></script>`;
  return shell({ id: g.id, lang, langs: GUIDE_LANGS, title: L(g.title), desc: L(g.desc), ld, body, headEnd: '<script>document.documentElement.className = "js"</script>\n', from: "Generated from tools/guides.mjs by tools/build-topic-pages.mjs. Change the text there, then run that script." });
}

mkdirSync(root + "mn", { recursive: true });
for (const s of sections) for (const lang of ["en", "mn"]) {
  const out = page(s.id, lang);
  if (/[>"\/]undefined|\[object Object\]|>null</.test(out)) throw new Error(`Bad text in ${lang} ${s.id}`);
  writeFileSync(`${root}${lang === "mn" ? "mn/" : ""}${s.id}.html`, out);
}
for (const g of GUIDES) for (const lang of GUIDE_LANGS) {
  for (const q of g.practice) if (q.o.length !== 4 || !(q.a in q.o)) throw new Error(`Bad practice question in ${g.id}`);
  const out = guide(g, lang);
  if (/[>"\/ ]undefined|\[object Object\]|>null</.test(out)) throw new Error(`Bad text in ${lang} ${g.id}`);
  writeFileSync(`${root}${lang === "mn" ? "mn/" : ""}${g.id}.html`, out);
}

const alt = (id, langs) => langs.length < 2 ? "" : langs.map(l => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${url(id, l)}"/>`).join("");
const entry = (loc, freq, pri, extra = "") => `  <url>\n    <loc>${loc}</loc>${extra}\n    <changefreq>${freq}</changefreq>\n    <priority>${pri}</priority>\n  </url>\n`;
writeFileSync(root + "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entry(SITE, "weekly", "1.0")}${[[sections, ["en", "mn"]], [GUIDES, GUIDE_LANGS]].flatMap(([list, langs]) => list.flatMap(s => langs.map(l => entry(url(s.id, l), "monthly", "0.9", alt(s.id, langs))))).join("")}</urlset>
`);
console.log("Built", sections.length * 2 + GUIDES.length * GUIDE_LANGS.length, "topic pages and sitemap.xml");
