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
const GUIDE_LANGS = ["en"], guideLangs = g => g.enOnly ? ["en"] : GUIDE_LANGS;

/* ---------- read the content out of index.html ---------- */
function slice(from, to){
  const a = html.indexOf("\n" + from), b = html.indexOf("\n" + to, a);
  if (a < 0 || b < 0) throw new Error(`Can't find "${from}" … "${to}" in index.html`);
  return html.slice(a, b);
}
const code = [
  slice("const STR = {", "const lang ="),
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
      lede: "A limit tells you what value a function is heading toward. This page covers AP Unit 1: finding limits with algebra, limits at infinity, continuity, and the Intermediate Value and Squeeze Theorems.", },
    mn: { title: "Хязгаар ба тасралтгүй чанар: AP Calculus хичээл, жишээ, дасгал",
      desc: "AP Calculus AB, BC-ийн хязгаар ба тасралтгүй чанарын үнэгүй хичээл монгол хэлээр: томьёо, алхам алхмаар бодсон жишээ, хариутай дасгал.", } },
  derivatives: {
    en: { title: "AP Calculus Derivatives: Rules, Worked Examples, Practice", h1: "Derivatives",
      desc: "Learn derivatives for AP Calculus AB and BC: the limit definition, product, quotient and chain rules, implicit differentiation and inverse functions, with worked examples and practice.",
      lede: "A derivative is the slope of a curve at one point, or how fast something is changing right now. This page covers AP Units 2 and 3, plus L’Hôpital’s rule: the definition, every rule you need, and implicit differentiation.", },
    mn: { title: "Уламжлал: AP Calculus дүрэм, жишээ, дасгал",
      desc: "AP Calculus AB, BC-ийн уламжлалын үнэгүй хичээл монгол хэлээр: үржвэр, ноогдвор, гинжин дүрэм, далд уламжлал, алхам алхмаар бодсон жишээ, хариутай дасгал.", } },
  integrals: {
    en: { title: "AP Calculus Integrals: FTC, u-Substitution, Examples, Practice", h1: "Integrals",
      desc: "Learn integrals for AP Calculus AB and BC: Riemann sums, the Fundamental Theorem of Calculus, u-substitution and BC integration techniques, with worked examples and practice.",
      lede: "An integral adds up a quantity as it changes, which on a graph is the area under a curve. This page covers AP Unit 6: Riemann sums, the Fundamental Theorem of Calculus, u-substitution, and the extra techniques for BC.", },
    mn: { title: "Интеграл: AP Calculus үндсэн теорем, орлуулга, жишээ, дасгал",
      desc: "AP Calculus AB, BC-ийн интегралын үнэгүй хичээл монгол хэлээр: Риманы нийлбэр, үндсэн теорем, u-орлуулга, алхам алхмаар бодсон жишээ, хариутай дасгал.", } },
  applications: {
    en: { title: "Applications of Derivatives and Integrals for AP Calculus", h1: "Applications of derivatives and integrals",
      desc: "Related rates, optimization, motion, differential equations, area and volume for AP Calculus AB and BC, with step-by-step worked examples and practice questions.",
      lede: "This is where derivatives and integrals answer real questions: how fast, how big, how far. It covers related rates, optimization, motion, differential equations, area and volume.", },
    mn: { title: "Уламжлал ба интегралын хэрэглээ: AP Calculus хичээл, дасгал",
      desc: "AP Calculus AB, BC-ийн хэрэглээний үнэгүй хичээл монгол хэлээр: холбоот хурд, оновчлол, хөдөлгөөн, дифференциал тэгшитгэл, талбай, эзлэхүүн, жишээ, дасгал.", } },
  series: {
    en: { title: "AP Calculus BC Series, Parametric and Polar: Lessons, Practice", h1: "Series, parametric and polar",
      desc: "Learn the AP Calculus BC topics: convergence tests, power and Taylor series, error bounds, parametric equations and polar area, with worked examples and practice.",
      lede: "These topics only appear on the BC exam. Learn when an infinite sum has a finite answer, how Taylor series copy a function, and how to do calculus with parametric and polar curves.", },
    mn: { title: "Цуваа, параметр ба туйлын координат: AP Calculus BC хичээл",
      desc: "AP Calculus BC-ийн үнэгүй хичээл монгол хэлээр: нийлэх шалгуур, Тейлорын цуваа, алдааны хязгаар, параметрт ба туйлын муруй, жишээ, хариутай дасгал.", } }
};
const UI = {
  en: { toc: "On this page", start: "Study this topic interactively", formulas: "All formulas", check: "Check your answer", ans: "Answer:", other: "Other topics",
    more: "More practice", moreD: "The full site has more questions on this topic, a graph you can drag, and free-response problems with scoring guides. You don’t need an account to start.",
    home: "Home", deeper: "One idea at a time", more1: "More on this:", steps: "How to do it", mist: "Common mistakes", wrong: "Wrong", right: "Right", exam: "On the AP exam", rel: "Related pages",
    drag: "Drag", move: "Move the picture", check1: "Quick check", js: { step: "Show the next step", next: "Next question", yes: "Yes.", no: "Not quite.", score: "You got {n} of {m} right." } },
  mn: { toc: "Энэ хуудсанд", start: "Энэ сэдвийг интерактивээр үзэх", formulas: "Бүх томьёо", check: "Хариугаа шалгах", ans: "Хариу:", other: "Бусад сэдэв",
    more: "Нэмэлт дасгал", moreD: "Үндсэн сайт дээр энэ сэдвийн илүү олон асуулт, чирж болдог график, үнэлгээний удирдамжтай нээлттэй асуултууд бий. Эхлэхэд бүртгэл хэрэггүй.",
    home: "Нүүр", deeper: "Нэг санааг дэлгэрэнгүй", more1: "Дэлгэрэнгүй:", steps: "Хэрхэн бодох вэ", mist: "Түгээмэл алдаа", wrong: "Буруу", right: "Зөв", exam: "AP шалгалт дээр", rel: "Холбоотой хуудсууд",
    drag: "Чирээрэй", move: "Зургийг хөдөлгөх", check1: "Түргэн шалгалт", js: { step: "Дараагийн алхам", next: "Дараагийн асуулт", yes: "Зөв.", no: "Арай биш.", score: "{m} асуултаас {n}-д нь зөв хариуллаа." } }
};

/* ---------- the 3D pictures of the main site: colors from pictures.js, descriptions from alt.js ---------- */
const win = {};
vm.runInNewContext(readFileSync(root + "pictures.js", "utf8").split("window.P3 =")[0], { window: win });
vm.runInNewContext(readFileSync(root + "alt.js", "utf8"), { window: win, N: (en, mn) => ({ en, mn }) });
const ART = win.ART.A, sceneAlt = ([tp, i], lang) => win.SCENE_ALT[tp][i][lang];
const topicArt = id => id === "derivatives" ? [...ART.home[id].slice(0, 2), ["derivatives", 1]] : ART.home[id];
const guideArt = g => ART[g.parent][g.lesson - 1];
// words on red are dark: these pages have more small text than the cards of the main site
const paint = a => `style="--bg:${a[0]};--fg:${a[0] === win.ART.C.red ? win.ART.C.black : a[1]}" data-art="${esc(JSON.stringify(a))}"`;
const card = (a, href, name, sub, cls = "") => `<a class="q-card${cls}" ${paint(a)} href="${href}"><i class="q-lit"></i><b>${name}</b><span>${sub}</span><i class="q-pc"></i></a>`;
const grid = list => `<div class="q-grid n${list.length === 4 ? 8 : list.length}">${list.join("")}</div>`;
const version = f => html.match(new RegExp(`"${f.replace(".", "\\.")}(\\?v=\\d+)?"`))[1] || ""; // the same address as on the main site, so the browser keeps one copy

/* ---------- pages ---------- */
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Links leave out .html: GitHub Pages opens limits.html at /limits.
const url = (id, lang) => SITE + (lang === "mn" ? "mn/" : "") + id;
function pickQuestions(id){
  const level = q => q.d || DIFF[q.id] || 2, all = Q.filter(q => q.tp === id && !q.calc);
  return [1, 2, 3].flatMap(d => all.filter(q => level(q) === d).slice(0, 2));
}
function shell({ id, topic = id, lang, langs = ["en", "mn"], title, desc, ld, body, from = "Generated from index.html by tools/build-topic-pages.mjs. Change the lessons there, then run that script." }){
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
<meta property="og:image" content="${SITE}share.jpg?v=3">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Professor Calc in big letters above a red ball rolling on a 3D curve with colored bars under it.">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#070D24">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=STIX+Two+Text:ital,wght@0,400;0,600;1,400;1,600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${up}fonts/site.css${version("fonts/site.css")}">
<link rel="stylesheet" href="${up}quiet.css${version("quiet.css")}">
<link rel="stylesheet" href="${up}topics.css?v=3">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
</head>
<body data-id="${id}" data-topic="${topic}">
<header class="tp-top">
  <a class="hm-brand" href="${up}"><img class="mk" src="${up}logo.svg" width="40" height="40" alt="">Professor Calc</a>
  <nav aria-label="${STR[lang].tTopics || U.other}">${sections.map(s => `<a href="${s.id}"${s.id === id ? ' aria-current="page"' : ""}>${esc(typeof s.short === "string" ? s.short : s.short[lang] ?? s.short.en)}</a>`).join("")}</nav>${langs.length > 1 ? `
  <div class="tp-lang">${["en", "mn"].map(l => l === lang ? `<span aria-current="true">${l === "en" ? "EN" : "МН"}</span>` : `<a href="${otherHref}" lang="${l}" hreflang="${l}" data-lang="${l}" aria-label="${l === "en" ? "English" : "Монгол"}">${l === "en" ? "EN" : "МН"}</a>`).join("")}</div>` : ""}
</header>
<main class="ls" data-ui="${esc(JSON.stringify({ ...U.js, report: STR[lang].rpBtn }))}">
${body}
</main>
<footer><p class="sig">${STR[lang].sig}</p><p>${STR[lang].footSrc}</p><p><a href="${up}#privacy">${STR[lang].privTitle}</a> · <a href="${up}#delete-data">${STR[lang].delTitle}</a> · <a class="tp-report" href="${up}#report">${STR[lang].rpBtn}</a></p><p>${STR[lang].ctNote} <a href="https://www.instagram.com/theprofessorcalc/" target="_blank" rel="noopener">@theprofessorcalc</a></p><p class="cb">${STR[lang].cbNote}</p></footer>
<script>
window.TG = { lang: () => "${lang}" }; // pictures.js asks for the language
// old links end in .html: show the short address
if (location.hostname === "professorcalc.com" && /\\.html$/.test(location.pathname)) history.replaceState(null, "", location.pathname.slice(0, -5) + location.search + location.hash);
// hide the placement test line once it has been taken
try { if (JSON.parse(localStorage.getItem("pc-diag") || "null")) document.getElementById("place").hidden = true; } catch (e) {}
// open the main site in the language of this page
document.querySelectorAll("a[href^='${up}']").forEach(function(a){ a.addEventListener("click", function(){ try { localStorage.setItem("tangent-lang", "${lang}"); } catch (e) {} }); });
</script>
<script src="${up}scenes.js${version("scenes.js")}" defer></script>
<script src="${up}pictures.js${version("pictures.js")}" defer></script>
<script src="${up}topic-pages.js?v=2" defer></script>
</body>
</html>
`;
}

/* the coloured block on top. pictures/<id>.webp is a still of the same 3D picture (tools/topic-pictures.cjs); the moving one replaces it */
const top = (a, id, lang, words) => `  <section class="ls-band" ${paint(a)}>
    <div class="ls-a">${words}</div>
    <div class="q-pc"><img src="${lang === "mn" ? "../" : "./"}pictures/${id}.webp" width="1200" height="960" alt="${esc(sceneAlt(a[2], lang))}"></div>
    <div class="ls-ctl" hidden><dl></dl><label><span>${UI[lang].drag}</span><input type="range" min="0" max="1000" value="0" aria-label="${UI[lang].move}"></label></div>
  </section>
`;
const quiz = (h, qs, lang) => `<section class="ls-check tp-quiz" id="practice"><h2>${h}</h2>${qs.map((q, i) => `
    <div class="tp-q" id="question-${i + 1}" data-a="${q.a}"${q.id ? ` data-q="${q.id}"` : ""}><div class="m">${q.q}</div><ol>${q.o.map(o => `<li>${o}</li>`).join("")}</ol>
      <details><summary>${UI[lang].check}</summary><p>${UI[lang].ans} ${"ABCDE"[q.a]}. <span class="why">${q.e}</span></p></details></div>`).join("")}
  </section>`;
const long = s => s.replace(/<[^>]+>|&\w+;/g, "").length > 34 ? " long" : "";

function page(id, lang){
  const P = { ...PAGE[id].en, ...PAGE[id][lang] }, U = UI[lang], sec = sections.find(s => s.id === id);
  const guides = GUIDES.filter(g => guideLangs(g).includes(lang));
  const L = o => o == null ? "" : typeof o === "string" ? o : o[lang] ?? o.en;
  const t = (k, vars = {}) => Object.entries(vars).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), STR[lang][k]);
  const h1 = lang === "en" ? P.h1 : L(sec.name), lede = lang === "en" ? P.lede : L(sec.note);
  const up = lang === "mn" ? "../" : "./", app = `${up}#${id}`;
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "LearningResource", name: h1, description: P.desc, url: url(id, lang), inLanguage: lang, isAccessibleForFree: true, learningResourceType: "Lesson", educationalLevel: "High school",
      about: { "@type": "Thing", name: "AP Calculus" }, license: "https://creativecommons.org/licenses/by-nc-sa/4.0/", isPartOf: { "@id": SITE + "#website" }, author: { "@id": SITE + "#anar" }, publisher: { "@id": SITE + "#org" } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Professor Calc", item: SITE }, { "@type": "ListItem", position: 2, name: h1, item: url(id, lang) }] }] };

  const lessons = LESSONS[id].map((ls, i) => { const [vol, ch] = ls.r.split("·"), a = ART[id][i], more = guides.filter(g => g.parent === id && g.lesson === i + 1); return `
  <article class="tp-ls" id="lesson-${i + 1}">
    <div class="tp-pic" ${paint(a)}><p class="unit">${t("apUnit", { n: ls.u })}${ls.bc ? " · BC" : ""}</p><h3>${esc(L(ls.t))}</h3><p>${fx(L(ls.idea))}</p><i class="q-pc" role="img" aria-label="${esc(sceneAlt(a[2], lang))}"></i></div>
    <div class="tp-how"><h4>${t("lHow")}</h4><ol>${ls.steps.map(s => `<li>${fx(L(s))}</li>`).join("")}</ol>
      <p class="ls-links">${more.map(g => `<a href="${g.id}">${U.more1} ${esc(pick(g.name, lang))}</a>`).join("")}<a href="https://openstax.org/details/books/calculus-volume-${vol}" rel="noopener">${t("lRead", { v: vol, s: ch })}</a></p></div>
    <div class="tp-one"><h4>${t("lExample")}</h4><div class="m">${L(ls.ex.q)}</div><div class="m">→ ${fx(L(ls.ex.a))}</div></div>
    <div class="tp-warn"><h4>${t("lWatch")}</h4><p>${fx(L(ls.warn))}</p></div>
  </article>`; }).join("");

  const worked = (WX[id] || []).map((ex, i) => `
  <article class="tp-wx"><h3>${t("wxEx", { i: i + 1 })}</h3>
    <div class="m tp-ask">${L(ex.q)}</div>
    <ol class="tp-work">${ex.s.map(s => `<li><div class="m">${L(s[0])}</div><p>${fx(L(s[1]))}</p></li>`).join("")}</ol>
  </article>`).join("");

  const formulas = F.filter(r => r[0] === id).map(r => `
    <li><b>${esc(L(r[2]))}${r[1] === "BC" ? ' <i class="tag">BC</i>' : ""}</b><div class="m">${L(r[3]).split(/(?:&nbsp;){2,}/).map(x => `<span>${x.trim()}</span>`).join(" ")}</div>${L(r[4]) ? `<p>${fx(L(r[4]))}</p>` : ""}</li>`).join("");
  const near = guides.filter(g => g.parent === id || g.also === id);

  return shell({ id, lang, title: P.title, desc: P.desc, ld, body: `${top(topicArt(id), id, lang, `<h1>${esc(h1)}</h1><p>${esc(lede)}</p>
      <div class="btns"><a class="ls-btn" href="${app}">${U.start}</a><a class="ls-btn ghost" href="#practice">${t("tPractice")}</a></div>`)}  <nav class="tp-toc" aria-label="${U.toc}">${LESSONS[id].map((ls, i) => `<a href="#lesson-${i + 1}">${esc(L(ls.t))}</a>`).join("")}<a href="#examples">${t("tWorked")}</a><a href="#formulas">${t("tKey")}</a></nav>
  <h2 class="out" id="lessons">${t("tLessons")}</h2>${lessons}
  <h2 class="out" id="examples">${t("tWorked")}</h2>
  <div class="tp-wxs">${worked}
  </div>
  <h2 class="out" id="formulas">${t("tKey")}</h2>
  <ul class="tp-fs">${formulas}
  </ul>
  ${quiz(t("tPractice"), pickQuestions(id).map(q => ({ id: q.id, a: q.a, q: L(q.q), o: q.o.map(L), e: fx(L(q.e)) })), lang)}
  <section class="tp-more"><h2>${U.more}</h2><p>${U.moreD}</p><div class="btns"><a class="ls-btn" href="${app}">${U.start}</a><a class="ls-btn" href="${up}#formulas">${U.formulas}</a></div><p class="place" id="place">${t("placeLine")} <a href="${up}#placement">${t("placeB")}</a></p></section>
${near.length ? `  <h2 class="out">${U.deeper}</h2>
  ${grid(near.map(g => guideCard(g, lang)))}
` : ""}  <h2 class="out">${U.other}</h2>
  ${grid(sections.filter(s => s.id !== id).map(s => card(topicArt(s.id), s.id, esc(L(s.short)), esc(L(s.note)))))}` });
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
  return parts.map((p, i) => i % 2 ? `<span class="im${p.length < 22 ? " nb" : ""}">${math(p)}</span>` : esc(p)).join("");
}
const guideCard = (g, lang) => card(guideArt(g), g.id, esc(pick(g.name, lang)), esc(pick(g.hook, lang)));

function guide(g, lang){
  const L = o => pick(o, lang), U = UI[lang], S = STR[lang], up = lang === "mn" ? "../" : "./";
  const sec = sections.find(s => s.id === g.parent), secName = typeof sec.name === "string" ? sec.name : sec.name[lang] ?? sec.name.en;
  const name = L(g.name);
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "LearningResource", name, description: L(g.desc), url: url(g.id, lang), inLanguage: lang, isAccessibleForFree: true, learningResourceType: "Lesson", educationalLevel: "High school",
      about: { "@type": "Thing", name: g.name[0] }, license: "https://creativecommons.org/licenses/by-nc-sa/4.0/", isPartOf: { "@id": SITE + "#website" }, author: { "@id": SITE + "#anar" }, publisher: { "@id": SITE + "#org" } },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Professor Calc", item: SITE }, { "@type": "ListItem", position: 2, name: secName, item: url(g.parent, lang) }, { "@type": "ListItem", position: 3, name, item: url(g.id, lang) }] }] };
  const wide = o => rich(L(o));
  const rule = rich(lang === "mn" && g.ruleMn || g.rule[0]);
  const table = `<div class="scroll"><table${g.table.phone ? ` class="${g.table.phone}"` : ""}><thead><tr>${g.table.head.map(h => `<th scope="col">${wide(h)}</th>`).join("")}</tr></thead><tbody>${g.table.rows.map(r => `<tr>${r.map((c, i) => `<td data-h="${esc(L(g.table.head[i]).replaceAll("$", ""))}">${wide(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const body = `${top(guideArt(g), g.id, lang, `<a class="ls-up" href="${g.parent}">${esc(secName)}, ${S.apUnit.replaceAll("{n}", g.unit)}${g.bc ? " · BC" : ""}</a><h1>${esc(name)}</h1><p>${wide(g.lede)}</p>`)}  <section class="tp-rule"><h2>${esc(L(g.line))}</h2><div class="ls-big${long(rule)}">${rule}</div><p>${wide(g.rule[1])}</p></section>
  <section class="ls-how"><h2>${U.steps}</h2><ol style="--n:${g.steps.length}">${g.steps.map((x, k) => `<li style="--k:${k}"><b>${k + 1}</b><p>${wide(x)}</p></li>`).join("")}</ol></section>
  <section class="tp-table"><h2>${esc(L(g.table.h))}</h2>${table}</section>
  <section class="ls-ex" id="examples"><h2>${S.tWorked}</h2>${g.examples.map((x, i) => `
    <article class="tp-x${g.pics ? " pics" : ""}" id="example-${i + 1}"><h3>${esc(L(x.t))}</h3>${g.pics ? '<div class="tp-xpic"></div>' : ""}<div class="tp-xin"><p class="tp-ask">${wide(x.q)}</p><ol class="tp-work">${x.s.map(([m, why, mMn]) => `<li><div class="m">${rich(lang === "mn" && mMn || m)}</div><p>${wide(why)}</p></li>`).join("")}</ol></div></article>`).join("")}
  </section>
  <section class="tp-bad"><h2>${U.mist}</h2><div>${g.mistakes.map(([bad, good, why]) => `<div><h3>${U.wrong}</h3><div class="m">${wide(bad)}</div><h3>${U.right}</h3><div class="m">${wide(good)}</div><p>${wide(why)}</p></div>`).join("")}</div></section>
  <section class="tp-exam"><h2>${U.exam}</h2><ul>${g.exam.map(x => `<li>${wide(x)}</li>`).join("")}</ul></section>
  ${quiz(U.check1, g.practice.map(q => ({ a: q.a, q: wide(q.q), o: q.o.map(wide), e: wide(q.e) })), lang)}
  <section class="tp-more"><h2>${U.more}</h2><p>${U.moreD}</p><div class="btns"><a class="ls-btn" href="${up}#${g.parent}/${g.lesson}">${U.start}</a></div></section>
  <h2 class="out">${U.rel}</h2>
  ${grid(g.related.map(r => GUIDES.find(x => x.id === r)).filter(x => guideLangs(x).includes(lang)).map(x => guideCard(x, lang)))}`;
  return shell({ id: g.id, topic: g.parent, lang, langs: guideLangs(g), title: L(g.title), desc: L(g.desc), ld, body, from: "Generated from tools/guides.mjs by tools/build-topic-pages.mjs. Change the text there, then run that script." });
}

mkdirSync(root + "mn", { recursive: true });
for (const s of sections) for (const lang of ["en", "mn"]) {
  const out = page(s.id, lang);
  if (/[>"\/]undefined|\[object Object\]|>null</.test(out)) throw new Error(`Bad text in ${lang} ${s.id}`);
  writeFileSync(`${root}${lang === "mn" ? "mn/" : ""}${s.id}.html`, out);
}
for (const g of GUIDES) for (const lang of guideLangs(g)) {
  for (const q of g.practice) if (q.o.length !== 4 || !(q.a in q.o)) throw new Error(`Bad practice question in ${g.id}`);
  const out = guide(g, lang);
  if (/[>"\/ ]undefined|\[object Object\]|>null</.test(out)) throw new Error(`Bad text in ${lang} ${g.id}`);
  writeFileSync(`${root}${lang === "mn" ? "mn/" : ""}${g.id}.html`, out);
}

const alt = (id, langs) => langs.length < 2 ? "" : langs.map(l => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${url(id, l)}"/>`).join("");
const entry = (loc, freq, pri, extra = "") => `  <url>\n    <loc>${loc}</loc>${extra}\n    <changefreq>${freq}</changefreq>\n    <priority>${pri}</priority>\n  </url>\n`;
writeFileSync(root + "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entry(SITE, "weekly", "1.0")}${[[sections, () => ["en", "mn"]], [GUIDES, guideLangs]].flatMap(([list, langsOf]) => list.flatMap(s => langsOf(s).map(l => entry(url(s.id, l), "monthly", "0.9", alt(s.id, langsOf(s)))))).join("")}</urlset>
`);
console.log("Built", sections.length * 2 + GUIDES.flatMap(guideLangs).length, "topic pages and sitemap.xml");
