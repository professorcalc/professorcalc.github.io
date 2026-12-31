/* The 3D pictures (scenes.js) on the cards of every page. A resting card is dark with a blue picture; the one that is
   pointed at fills with its colour and moves. Only one picture moves at a time.
   P3: used by home.js and lesson.js. artTile(host, art, live): used by the practice page. */
window.ART = (() => {
  const C = { night: "#0B1236", black: "#04060D", blue: "#2546E6", red: "#F2492F", gold: "#F0B93A", cream: "#F3ECDD", sky: "#A9C6FF", pine: "#0E5C49" }, deep = "#26349A";
  const set = (tp, s) => s.split(" ").map((k, i) => [C[k] || deep, /cream|gold|sky/.test(k) ? C.night : C.cream, [tp, i]]);
  const A = { limits: set("limits", "blue cream deep red gold"), derivatives: set("derivatives", "deep red sky gold cream blue deep"), integrals: set("integrals", "blue cream deep gold sky deep red"),
    applications: set("applications", "deep red pine gold cream blue deep gold pine sky red cream gold blue pine cream sky"), series: set("series", "cream pine red deep deep gold") };
  const as = (k, tp, i) => [C[k] || deep, /cream|gold|sky/.test(k) ? C.night : C.cream, [tp, i]];
  /* the seven places of the home page */
  A.home = { limits: as("blue", "limits", 0), derivatives: as("cream", "more", "derivatives"), integrals: as("deep", "integrals", 0), applications: as("red", "applications", 10), series: as("pine", "series", 1), practice: as("sky", "more", "practice"), formulas: as("gold", "more", "formulas") };
  A.tests = { all: A.home.practice, calc: as("red", "series", 2), diag: as("deep", "applications", 0), mock: as("gold", "derivatives", 3), full: as("pine", "series", 1), mistakes: as("cream", "limits", 1) };
  A.frp = as("cream", "integrals", 1);
  return { A, C };
})();
window.P3 = (() => {
"use strict";
const CALM = matchMedia("(prefers-reduced-motion:reduce)").matches, TOUCH = matchMedia("(hover:none)").matches, S = window.S3, ok = () => !!(S && S.start());
let pics = [], mover = null, rest = null, raf = 0, last = 0, todo = [], cap = 2.4e6, slow = 16, ticks = 0;
/* the numbers under a simulation, in Mongolian */
const MN = { "left side": "зүүн тал", "right side": "баруун тал", "at x = 3": "x = 3 үед", height: "өндөр", gap: "зай", "top curve": "дээд муруй", "bottom curve": "доод муруй", slope: "налалт", "slope 2x": "налалт 2x", "two strips": "хоёр зурвас", corner: "булан", "big gear": "том араа", "small gear": "жижиг араа", "mirrored slope": "толин налалт", bars: "багана", area: "талбай", exact: "яг утга", "area so far": "одоогийн талбай", "slope at x = 1": "x = 1 дэх налалт", "width in": "өргөн", "whole box": "бүтэн", "taken away": "хассан", left: "үлдсэн", "stop at": "төгсгөл", time: "хугацаа", "position t²": "байрлал t²", "speed 2t": "хурд 2t", base: "суурь", top: "орой", "top falls at": "орой буух хурд", line: "шулуун", "real √x": "жинхэнэ √x", "average speed": "дундаж хурд", "speed now": "одоогийн хурд", shape: "хэлбэр", width: "өргөн", "height y": "өндөр y", "slope y′": "налалт y′", turned: "эргэлт", pieces: "хэсэг", total: "нийлбэр", "1/n total": "1/n нийлбэр", "1/n² total": "1/n² нийлбэр", "powers used": "гишүүн", highest: "дээд зэрэг", speed: "хурд", angle: "өнцөг", "highest point": "хамгийн өндөр", average: "дундаж", "slice side": "зүсмэлийн тал", "volume so far": "одоогийн эзлэхүүн", steps: "алхам", "Euler’s y(2)": "Эйлерийн y(2)", "real y(2)": "жинхэнэ y(2)", fish: "загас", week: "долоо хоног", "new fish per week": "долоо хоногт нэмэгдэх", "end to end": "үзүүрээс үзүүр", "curve length": "муруйн урт", "whole area": "бүтэн талбай", "flat part": "тэгш хэсэг", "curved part": "муруй хэсэг", hour: "цаг", cells: "эс", "top − bottom": "дээд − доод", "outer radius": "гадна радиус", "inner radius": "дотор радиус" };
const VAL = [["no total", "байхгүй"], ["turns", "эргэлт"], ["frown", "гүдгэр"], ["smile", "хотгор"], ["switch", "солигдоно"], ["ft/s", "фут/с"], ["ft", "фут"], ["m/s", "м/с"], [" m²", " м²"], [" m", " м"], [" s", " с"]];
const say = R => TG.lang() !== "mn" ? R : R.map(([k, v]) => { v = String(v); const w = VAL.find(x => v.endsWith(x[0])); return [MN[k] || k, w ? v.slice(0, -w[0].length) + w[1] : v]; });
function draw(p){
  if (!ok()) return; const cw = p.cv.clientWidth, ch = p.cv.clientHeight; if (!cw || !ch) return; const box = p.cv.getBoundingClientRect(), at = p.under ? below(p, box) : p.at.getBoundingClientRect(); if (at.width < 8 || at.height < 8) return;
  const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(cap / (cw * ch))), W = Math.round(cw * d), H = Math.round(ch * d); if (p.cv.width !== W || p.cv.height !== H) { p.cv.width = W; p.cv.height = H; }
  p.read = S.paint(S.stage(p.scene[0], p.scene[1], p.bg), p.g, W, H, { x: (at.left - box.left) * d, y: (at.top - box.top) * d, w: at.width * d, h: at.height * d }, p.p === undefined ? .5 - .5 * Math.cos(p.t * .8) : p.p, p);
}
/* the free space under the words of a card */
const below = (p, box) => { const words = [...p.host.children].filter(e => !e.matches("canvas,.q-lit") && e.offsetWidth), y = Math.max(box.top, ...words.map(e => e.getBoundingClientRect().bottom)) + 6; return { left: box.left + 12, top: y, width: box.width - 24, height: box.bottom - y - 12 }; };
/* still pictures are painted one per frame, so opening a page stays smooth */
function later(p){ if (!todo.includes(p)) todo.push(p); if (todo.length === 1) requestAnimationFrame(function go(){ const p = todo[0]; if (p && p.cv.isConnected) draw(p); todo.shift(); if (todo.length) requestAnimationFrame(go); }); }
const size = new ResizeObserver(es => es.forEach(e => { const p = pics.find(p => p.cv === e.target); if (!p) return; later(p); if (p === rest && !mover) move(p); }));
function pic(host, at, art, o = {}){
  pics = pics.filter(p => { if (p.cv.isConnected) return true; size.unobserve(p.cv); return false; });
  const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); host.prepend(cv); const p = { host, cv, at, under: !at, g: cv.getContext("2d"), scene: art[2], bg: art[0], t: 1.5, x: 0, y: 0, ...o }; pics.push(p); size.observe(cv); return p;
}
function move(p){ mover = p; if (p) draw(p); if (p && !raf && !CALM) { last = performance.now(); raf = requestAnimationFrame(tick); } }
function tick(now){
  raf = 0; const m = mover; if (!m) return; if (!m.cv.isConnected || !m.cv.clientWidth) { mover = null; return; }
  const gone = Math.max(0, now - last), dt = Math.min(.05, gone / 1000); last = now;
  if (!document.hidden) { slow += (Math.min(gone, 200) - slow) * .05; if (++ticks > 50 && slow > 30 && cap > 5e5) { cap *= .5; ticks = 0; slow = 16; } // a slow phone gets fewer pixels
    m.t += dt; const k = Math.min(1, dt * 6); m.x += ((m.tx || 0) - m.x) * k; m.y += ((m.ty || 0) - m.y) * k; draw(m); }
  raf = requestAnimationFrame(tick);
}
if (S) S.again = () => pics.forEach(later);
document.fonts.addEventListener("loadingdone", () => pics.forEach(later)); // the words take another height, so the free space changes
/* the object leans toward the pointer */
const lean = (el, get) => el.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const r = el.getBoundingClientRect(), p = get(); if (p) { p.tx = -((e.clientX - r.left) / r.width - .5) * .7; p.ty = ((e.clientY - r.top) / r.height - .5) * .35; if (p.wake) p.wake(); } });
function spot(c, x, y){ const r = c.getBoundingClientRect(); c.style.setProperty("--x", (x === undefined ? r.width / 2 : x - r.left) + "px"); c.style.setProperty("--y", (y === undefined ? r.height : y - r.top) + "px"); void c.offsetWidth; c.classList.add("on"); }
/* a group of cards of which one is lit */
function lights(cards){
  let cur = null; const light = (c, x, y) => { if (cur === c) { if (c && mover !== c.live) move(c.live); return; } if (cur) cur.classList.remove("on"); cur = c; if (!c) return move(null); spot(c, x, y); move(c.live || null); };
  cards.forEach(c => { c.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") light(c, e.clientX, e.clientY); }); c.addEventListener("pointerdown", e => light(c, e.clientX, e.clientY)); c.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) light(c); }); }); return light;
}
const paint = art => `--bg:${art[0]};--fg:${art[1]}`;
const card = (art, href, name, sub, cls = "") => `<a class="q-card ${cls}" style="${paint(art)}" href="#${href}"><i class="q-lit"></i><b>${name}</b>${sub ? `<span>${sub}</span>` : ""}<i class="q-pc"></i></a>`;
function dress(c, art){ const at = c.querySelector(".q-pc"); pic(c, at, art, { quiet: true }); c.live = pic(c.querySelector(".q-lit"), at, art); lean(c, () => c.live); }
/* going somewhere: the card's colour fills the screen, then the page is there */
document.addEventListener("click", e => {
  const c = e.target.closest("a.q-card"); if (!c || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); const go = () => c.go ? c.go() : location.hash = c.getAttribute("href"); if (CALM) return go(); if (window.flooding) return; window.flooding = true;
  const r = c.getBoundingClientRect(), f = document.createElement("div"); f.className = "q-flood"; f.style.background = c.style.getPropertyValue("--bg"); document.body.append(f);
  f.animate([{ clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 28px)` }, { clipPath: "inset(0 0 0 0 round 0)" }], { duration: 340, easing: "cubic-bezier(.6,0,.2,1)", fill: "both" }).finished.then(() => { go(); return new Promise(r => setTimeout(r, 60)); }).then(() => { window.flooding = false; return f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "both" }).finished; }).finally(() => { window.flooding = false; f.remove(); });
});
/* practice page: "on" is a full-colour picture that keeps moving, "hover" is a resting card */
window.artTile = (host, art, live) => {
  host.style.cssText += ";" + paint(art);
  if (live === "on") { const p = pic(host, null, art); p.cv.className = "art"; rest = p; move(p); return; }
  host.classList.add("q-tile"); const lit = document.createElement("i"); lit.className = "q-lit"; host.prepend(lit); pic(host, null, art, { quiet: true }); const p = pic(lit, null, art); p.host = host; lean(host, () => p);
  const stay = host.getAttribute("aria-pressed") === "true", on = (x, y) => { spot(host, x, y); move(p); }, off = () => { if (!stay) host.classList.remove("on"); if (mover === p) move(rest && rest.cv.isConnected ? rest : null); }; if (stay) { spot(host); later(p); }
  host.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") on(e.clientX, e.clientY); }); host.addEventListener("pointerleave", off); host.addEventListener("focus", () => { if (host.matches(":focus-visible")) on(); }); host.addEventListener("blur", off);
};
return { CALM, TOUCH, ok, draw, later, pic, move, lean, lights, paint, card, dress, say, mover: () => mover };
})();
