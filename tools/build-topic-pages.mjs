// Builds the topic pages (limits.html, mn/limits.html, ...) and sitemap.xml from the lessons inside index.html.
// After changing a lesson, example, formula or question in index.html, run:  node tools/build-topic-pages.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const html = readFileSync(root + "index.html", "utf8");
const SITE = "https://professorcalc.com/";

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
    foot: "Professor Calc is a free AP Calculus AB and BC study site, made by", home: "Home", junior: "a high school junior" },
  mn: { toc: "Энэ хуудсанд", start: "Энэ сэдвийг интерактивээр үзэх", formulas: "Бүх томьёо", check: "Хариугаа шалгах", ans: "Хариу:", other: "Бусад сэдэв",
    more: "Нэмэлт дасгал", moreD: "Үндсэн сайт дээр энэ сэдвийн илүү олон асуулт, чирж болдог график, үнэлгээний удирдамжтай нээлттэй асуултууд бий. Үнэгүй бөгөөд эхлэхэд бүртгэл хэрэггүй.",
    foot: "Professor Calc бол AP Calculus AB, BC-ийн үнэгүй сайт. Үүсгэн байгуулагч:", home: "Нүүр", junior: "ахлах ангийн сурагч" }
};

/* ---------- figures ---------- */
const W = 560, H = 300;
function fig(id, alt){
  const box = { limits: [-1.5, 3.5, -1, 4.2], derivatives: [-2.2, 2.6, -1.4, 4.6], integrals: [-.4, 4.4, -.5, 4.2], applications: [-.8, 2.8, -.8, 4.6], series: [-4.4, 4.4, -2.1, 2.1] }[id];
  const X = x => +((x - box[0]) / (box[1] - box[0]) * W).toFixed(1), Y = y => +(H - (y - box[2]) / (box[3] - box[2]) * H).toFixed(1);
  const path = (f, a, b) => { let d = ""; for (let i = 0; i <= 80; i++) { const x = a + (b - a) * i / 80; d += (i ? "L" : "M") + X(x) + " " + Y(f(x)); } return d; };
  const line = (f, a, b, c, extra = "") => `<path d="${path(f, a, b)}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" ${extra}/>`;
  const seg = (x1, y1, x2, y2, extra = "") => `<path d="M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}" fill="none" stroke="#5E574A" stroke-width="1.5" ${extra}/>`;
  const txt = (x, y, s, c = "#1C2433") => `<text x="${X(x)}" y="${Y(y)}" fill="${c}" font-family="STIX Two Text,Times New Roman,serif" font-style="italic" font-size="19">${s}</text>`;
  const NAVY = "#16233A", PEN = "#9C2F2F", DASH = 'stroke-dasharray="6 6"';
  let s = seg(box[0], 0, box[1], 0) + seg(0, box[2], 0, box[3]);
  if (id === "limits") s += seg(1, 0, 1, 2, DASH) + seg(0, 2, 1, 2, DASH) + line(x => x + 1, -1.4, 3.1, NAVY) + `<circle cx="${X(1)}" cy="${Y(2)}" r="7" fill="#F7F1E3" stroke="${PEN}" stroke-width="3"/>` + txt(.94, -.45, "1") + txt(-.22, 1.9, "2") + txt(1.75, 1.95, "y = (x² − 1)/(x − 1)");
  if (id === "derivatives") s += line(x => x * x, -2.05, 2.1, NAVY) + line(x => 2 * x - 1, -.1, 2.5, PEN) + `<circle cx="${X(1)}" cy="${Y(1)}" r="7" fill="${PEN}"/>` + txt(-1.75, 3.7, "y = x²", NAVY) + txt(1.35, .95, "f′(1) = 2", PEN);
  if (id === "integrals") { const f = x => .25 * x * x + .4; for (let i = 0; i < 8; i++) { const x = i * .5, h = f(x + .25); s += `<rect x="${X(x)}" y="${Y(h)}" width="${+(X(.5) - X(0)).toFixed(1)}" height="${+(Y(0) - Y(h)).toFixed(1)}" fill="rgba(201,162,90,.35)" stroke="#C9A25A" stroke-width="1.5"/>`; } s += line(f, -.3, 3.85, NAVY) + txt(2.1, 2.7, "y = f(x)", NAVY); }
  if (id === "applications") { const hi = x => 2 * x, lo = x => x * x; s += `<path d="${path(hi, 0, 2)}${path(lo, 2, 0).replace("M", "L")}Z" fill="rgba(201,162,90,.4)"/>` + line(hi, -.3, 2.25, PEN) + line(lo, -.7, 2.1, NAVY) + txt(.45, 2.3, "y = 2x", PEN) + txt(1.75, 1.9, "y = x²", NAVY); }
  if (id === "series") s += line(x => Math.sin(x), -4.3, 4.3, NAVY) + line(x => x - x ** 3 / 6, -3.05, 3.05, PEN, 'stroke-dasharray="9 7"') + txt(3.0, .55, "sin x", NAVY) + txt(-2.75, 1.5, "x − x³/6", PEN);
  return `<figure class="card fig"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(alt)}">${s}</svg><figcaption>${esc(alt)}</figcaption></figure>`;
}

/* ---------- pages ---------- */
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = (id, lang) => SITE + (lang === "mn" ? "mn/" : "") + id + ".html";
function pickQuestions(id){
  const level = q => q.d || DIFF[q.id] || 2, all = Q.filter(q => q.tp === id && !q.calc);
  return [1, 2, 3].flatMap(d => all.filter(q => level(q) === d).slice(0, 2));
}
function page(id, lang){
  const P = { ...PAGE[id].en, ...PAGE[id][lang] }, U = UI[lang], sec = sections.find(s => s.id === id);
  const L = o => o == null ? "" : typeof o === "string" ? o : o[lang] ?? o.en;
  const t = (k, vars = {}) => Object.entries(vars).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), STR[lang][k]);
  const h1 = lang === "en" ? P.h1 : L(sec.name), lede = lang === "en" ? P.lede : L(sec.note);
  const up = lang === "mn" ? "../" : "./", app = `${up}#${id}`, other = lang === "mn" ? "en" : "mn";
  const otherHref = lang === "mn" ? `../${id}.html` : `mn/${id}.html`;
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
    <p class="n"><a href="https://openstax.org/details/books/calculus-volume-${vol}" rel="noopener">${t("lRead", { v: vol, s: ch })}</a></p>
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

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- Generated from index.html by tools/build-topic-pages.mjs. Change the lessons there, then run that script. -->
<title>${esc(P.title)}</title>
<meta name="description" content="${esc(P.desc)}">
<link rel="canonical" href="${url(id, lang)}">
<link rel="alternate" hreflang="en" href="${url(id, "en")}">
<link rel="alternate" hreflang="mn" href="${url(id, "mn")}">
<link rel="alternate" hreflang="x-default" href="${url(id, "en")}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Professor Calc">
<meta property="og:url" content="${url(id, lang)}">
<meta property="og:title" content="${esc(P.title)}">
<meta property="og:description" content="${esc(P.desc)}">
<meta property="og:image" content="${SITE}preview.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#16233A">
<link rel="icon" href="${up}icon-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=STIX+Two+Text:ital,wght@0,400;0,600;1,400;1,600&family=Cormorant+Garamond:wght@500;600&family=Golos+Text:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${up}topics.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
</head>
<body>
<header class="bar">
  <a class="brand" href="${up}">∂ Professor Calc</a>
  <nav><a href="${up}">${U.home}</a><a href="${otherHref}" lang="${other}" hreflang="${other}" data-lang="${other}">${other === "mn" ? "Монгол" : "English"}</a></nav>
</header>
<main>
  <div class="head">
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
  <h2 class="out">${U.other}</h2>
  <ul class="others">${sections.filter(s => s.id !== id).map(s => `<li><a href="${s.id}.html"><b>${esc(L(s.short))}</b><span>${esc(L(s.note))}</span></a></li>`).join("")}</ul>
</main>
<footer><p>${U.foot} Anar Anand, ${U.junior}.</p><p>${t("footSrc")}</p></footer>
<script>
// hide the placement test line once it has been taken
try { if (JSON.parse(localStorage.getItem("pc-diag") || "null")) document.getElementById("place").hidden = true; } catch (e) {}
// open the main site in the language of this page
document.querySelectorAll("a[href^='${up}']").forEach(function(a){ a.addEventListener("click", function(){ try { localStorage.setItem("tangent-lang", "${lang}"); } catch (e) {} }); });
</script>
</body>
</html>
`;
}

mkdirSync(root + "mn", { recursive: true });
for (const s of sections) for (const lang of ["en", "mn"]) {
  const out = page(s.id, lang);
  if (/[>"\/]undefined|\[object Object\]|>null</.test(out)) throw new Error(`Bad text in ${lang} ${s.id}`);
  writeFileSync(`${root}${lang === "mn" ? "mn/" : ""}${s.id}.html`, out);
}

const alt = id => ["en", "mn"].map(l => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${url(id, l)}"/>`).join("");
const entry = (loc, freq, pri, extra = "") => `  <url>\n    <loc>${loc}</loc>${extra}\n    <changefreq>${freq}</changefreq>\n    <priority>${pri}</priority>\n  </url>\n`;
writeFileSync(root + "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entry(SITE, "weekly", "1.0")}${sections.flatMap(s => ["en", "mn"].map(l => entry(url(s.id, l), "monthly", "0.9", alt(s.id)))).join("")}</urlset>
`);
console.log("Built", sections.length * 2, "topic pages and sitemap.xml");
