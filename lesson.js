/* The lessons of a topic (cards), and one lesson: a 3D simulation that plays as you scroll or that you drag, then the steps, an example, a quick check and the next lesson.
   An open lesson has its own address, for example #derivatives/4. moving.js calls lessonPage(box, topic, kit). */
(() => {
"use strict";
const { CALM, TOUCH } = P3, say = (en, mn) => L(N(en, mn)), clamp = p => Math.max(0, Math.min(1, p)); let stop = null;
/* On Dec 31 2026 two lessons of Applications became six, so the last lesson a student opened may have a new number. */
{ const l = loadJSON("pc-last", null); if (l && !l.v && l.tp) saveJSON("pc-last", { tp: l.tp, i: l.tp !== "applications" || l.i < 7 ? l.i : l.i === 7 ? 9 : l.i + 4, v: 2 }); }
const place = tp => { const [v, n] = location.hash.slice(1).split("/"); return v === tp && LESSONS[tp][n - 1] ? n - 1 : null; };
window.openLesson = (tp, i) => { location.hash = `${tp}/${i + 1}`; };
window.lessonTitle = tp => { const i = place(tp); return i === null ? "" : L(LESSONS[tp][i].t); };
window.lessonPage = (box, tp, kit) => {
  if (stop) stop(); stop = null; const i = place(tp); document.getElementById("topicView").classList.toggle("in-lesson", i !== null); box.className = i === null ? "lessons" : "lessons ls"; kit.clearFigs();
  if (i !== null) document.title = lessonTitle(tp) + " · Professor Calc"; // the first page load gets here after route()
  if (i === null) grid(box, tp); else stop = lesson(box, tp, i, kit);
};
function grid(box, tp){
  const A = ART.A[tp], LS = LESSONS[tp], l = loadJSON("pc-last", null); box.innerHTML = `<div class="q-grid n${LS.length}">${LS.map((x, i) => P3.card(A[i], `${tp}/${i + 1}`, L(x.t), "")).join("")}</div>`;
  const cs = [...box.firstChild.children]; cs.forEach((c, i) => P3.dress(c, A[i])); P3.lights(cs)(cs[l && l.tp === tp && cs[l.i] ? l.i : 0]);
}
function lesson(box, tp, i, kit){
  const LS = LESSONS[tp], l = LS[i], g = ART.A[tp][i], q = kit.ASKS[tp][i], end = i + 1 === LS.length, n = end ? ART.A.home.practice : ART.A[tp][i + 1], name = L(sections.find(s => s.id === tp).short), vol = l.r.split("·"), figs = kit.FIGS[tp + i]; saveJSON("pc-last", { tp, i, v: 2 });
  const len = L(l.ex.q).replace(/<[^>]+>|&\w+;/g, "").length;
  box.innerHTML = `<div class="ls-tell"><div class="ls-band" style="${P3.paint(g)}"><div class="ls-a"><a class="ls-up" href="#${tp}">${name}, ${say(`lesson ${i + 1} of ${LS.length}`, `${LS.length} хичээлийн ${i + 1}`)}</a><h1>${L(l.t)}</h1><p>${L(q.h)}${mnBtn([l.t, q.h])}</p></div><div class="ls-b"><h2>${say("The idea", "Гол санаа")}</h2><p>${fx(L(l.idea))}${mnBtn(l.idea, fx)}</p></div><i class="q-pc" role="img" aria-label="${L(SCENE_ALT[tp][i])}"></i><div class="ls-ctl"><dl></dl><label><span>${say("Drag", "Чир")}</span><input type="range" min="0" max="1000" value="0" aria-label="${say("Move the picture", "Зургийг хөдөлгөх")}"></label></div></div></div>
    <section class="ls-how"><h2>${t("lHow")}</h2><ol style="--n:${l.steps.length}">${l.steps.map((s, k) => `<li style="--k:${k}"><b>${k + 1}</b><p>${fx(L(s))}${mnBtn(s, fx)}</p></li>`).join("")}</ol></section>
    ${figs ? `<section class="ls-fig"><div class="lp"></div></section>` : ""}
    <section class="ls-ex"><h2>${t("lExample")}</h2><p class="ls-big ${len > 34 ? "long" : ""}">${L(l.ex.q)}${mnBtn(l.ex.q)}</p><div class="ls-ans"><button type="button" class="ls-btn" data-show>${say("Show the answer", "Хариуг харах")}</button><p hidden>${fx(L(l.ex.a))}${mnBtn(l.ex.a, fx)}</p></div><div class="ls-links">${l.g ? `<button type="button" data-graph>${t("lGraph")}</button>` : ""}<a href="https://openstax.org/details/books/calculus-volume-${vol[0]}" target="_blank" rel="noopener">${t("lRead", { v: vol[0], s: vol[1] })}</a><span>${t("apUnit", { n: l.u })}${l.bc || tp === "series" ? " · BC" : ""}</span></div></section>
    <section class="ls-watch"><h2>${t("lWatch")}</h2><p>${fx(L(l.warn))}${mnBtn(l.warn, fx)}</p></section>
    <section class="ls-check"><h2>${say("Quick check", "Түргэн шалгалт")}</h2><p>${L(q.q)}${mnQuestion(q.q, q.o)}</p><div class="ls-opts">${q.o.map(o => `<button type="button" class="ls-btn">${L(o)}</button>`).join("")}</div><p class="ls-said" role="status"></p>${rpBtn("qc", tp + ":" + i)}</section>
    ${P3.card(n, end ? "practice" : `${tp}/${i + 2}`, end ? say(`Practice ${name}`, `${name}: дасгал`) : L(LS[i + 1].t), say("Next", "Дараагийнх"), "ls-next")}`;
  const $ = s => box.querySelector(s), h1 = $("h1"), fit = () => { h1.style.fontSize = ""; const w = h1.clientWidth, x = h1.scrollWidth; if (x > w && w) h1.style.fontSize = parseFloat(getComputedStyle(h1).fontSize) * w / x * .98 + "px"; }; fit(); document.fonts.ready.then(fit);
  /* the stage: scrolling plays the lesson, dragging takes over */
  const tell = $(".ls-tell"), band = $(".ls-band"), r = $("input"), dl = $("dl"), a = $(".ls-a"), b = $(".ls-b"), nx = $(".ls-next"), sp = P3.pic(band, band.querySelector(".q-pc"), g, { p: 0, pad: 1.17 }); P3.dress(nx, n); let flat = null; if (!P3.ok()) { const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); band.querySelector(".q-pc").append(svg); flat = kit.draw(svg, tp, i); } // no 3D in this browser: the flat drawing
  if (end) nx.go = () => TG.practiceTopic(tp);
  let mine = null, s = 0, at0 = 0, run = 0, then = 0, names = "", live = true;
  const part = (u, v) => clamp((s - u) / (v - u)), want = () => mine === null ? .3 + .7 * part(.1, .92) : mine;
  const show = () => { flat ? flat(sp.p) : P3.draw(sp); r.value = sp.p * 1000; r.style.setProperty("--p", sp.p * 100 + "%"); const R = P3.say(sp.read || []), key = R.map(x => x[0]).join(); if (key !== names) { names = key; dl.innerHTML = R.map(x => `<div><dt>${x[0]}</dt><dd></dd></div>`).join(""); } dl.querySelectorAll("dd").forEach((e, k) => { const v = String(R[k][1]); if (e.innerHTML !== v) e.innerHTML = v; }); };
  const step = now => { run = 0; if (!live || !band.isConnected) return; const k = CALM ? 1 : 1 - Math.exp(-Math.max(0, Math.min(.05, (now - then) / 1000)) * (mine === null ? 5 : 14)); then = now; const tx = (sp.tx || 0) + (s - .4) * .4, ty = sp.ty || 0, d = Math.abs(want() - sp.p) + Math.abs(tx - sp.x) + Math.abs(ty - sp.y); sp.p += (want() - sp.p) * k; sp.x += (tx - sp.x) * k; sp.y += (ty - sp.y) * k; if (Math.abs(want() - sp.p) < .0015) sp.p = want(); show(); if (d > .002) sp.wake(); };
  sp.wake = () => { if (!run) { if (performance.now() - then > 100) then = performance.now() - 16; run = requestAnimationFrame(step); } };
  const scroll = () => { const T = tell.getBoundingClientRect(), room = tell.offsetHeight - band.offsetHeight; s = room > 0 ? clamp((band.getBoundingClientRect().top - T.top) / room) : 0; if (mine !== null && Math.abs(s - at0) > .06) mine = null; const u = part(.08, .3), v = part(.3, .52); a.style.cssText = `opacity:${1 - u};transform:translateY(${-u * 60}px);visibility:${u < 1 ? "visible" : "hidden"}`; b.style.cssText = `opacity:${v};transform:translateY(${(1 - v) * 60}px)`; if (T.bottom > 0) { if (P3.mover() && P3.mover() === nx.live) lit(null); sp.wake(); } };
  const take = p => { mine = clamp(p); at0 = s; sp.wake(); };
  P3.lean(band, () => sp); r.oninput = () => take(r.value / 1000);
  let from = null; band.addEventListener("pointerdown", e => { if (e.target.closest("a,label,input,button") || e.button) return; from = [e.clientX, sp.p]; if (e.pointerType === "mouse") e.preventDefault(); }); band.addEventListener("pointermove", e => { if (!from) return; if (!band.hasPointerCapture(e.pointerId)) { if (Math.abs(e.clientX - from[0]) < 5) return; band.setPointerCapture(e.pointerId); } take(from[1] + (e.clientX - from[0]) / band.clientWidth * 1.4); }); ["pointerup", "pointercancel"].forEach(t => band.addEventListener(t, () => from = null));
  const lit = P3.lights([nx]); nx.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") lit(null); }); let watch = null; if (TOUCH) { watch = new IntersectionObserver(es => es.forEach(e => lit(e.isIntersecting ? nx : null)), { threshold: .6 }); watch.observe(nx); }
  addEventListener("scroll", scroll, { passive: true }); addEventListener("resize", fit); scroll();
  $("[data-show]").onclick = e => { e.target.nextElementSibling.hidden = false; e.target.remove(); }; const gr = $("[data-graph]"); if (gr) gr.onclick = () => TG.graph(l.g);
  const bs = [...box.querySelectorAll(".ls-opts button")]; bs.forEach((x, k) => x.onclick = () => { bs.forEach((y, j) => { y.disabled = true; y.classList.toggle("yes", j === q.a); }); if (k !== q.a) x.classList.add("no"); $(".ls-said").innerHTML = `<b>${k === q.a ? say("Yes.", "Зөв.") : say("Not quite.", "Арай биш.")}</b> ${L(q.e)}${mnBtn(q.e)}`; });
  if (figs) kit.addFigs($(".ls-fig .lp"), i, figs.length - 1);
  return () => { live = false; removeEventListener("scroll", scroll); removeEventListener("resize", fit); if (watch) watch.disconnect(); };
}
/* practice: the progress bars above a question are 3D and rise with each answer */
window.riseBars = (track, answers, now, fresh) => {
  if (!P3.ok() || answers.length > 24) return; track.classList.add("q-bars"); const at = document.createElement("i"); at.className = "q-pc"; track.append(at);
  const st = answers.map((x, j) => x === null ? [0, 0] : [x ? 1 : 2, j === fresh ? 0 : 1]), p = P3.pic(track, at, ["#04060D", "", ["more", "bars"]], { p: st, now, wide: 10.2, tall: 1.62, cy: .5, flat: true, turn: .55 });
  if (fresh < 0) return; if (CALM) { st[fresh][1] = 1; return; } const t0 = performance.now(); (function go(t){ const u = clamp((t - t0) / 700); st[fresh][1] = 1 - (1 - u) ** 3; P3.draw(p); if (u < 1 && p.cv.isConnected) requestAnimationFrame(go); })(t0);
};
})();
