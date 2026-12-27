/* The pages Google shows (limits, chain-rule, ...). Everything is already in the page as plain text and still pictures, so Google
   and people without JavaScript get all of it. This file brings the 3D pictures to life (scenes.js, pictures.js), opens worked
   examples one step at a time and marks the practice answers. The pages are built by tools/build-topic-pages.mjs. */
(() => {
"use strict";
const all = (q, box = document) => [...box.querySelectorAll(q)], $ = (q, box = document) => box.querySelector(q), UI = JSON.parse($("main").dataset.ui), CALM = P3.CALM;
const tag = (n, cls, html = "") => { const e = document.createElement(n); e.className = cls; e.innerHTML = html; if (n === "button") e.type = "button"; return e; };
const clamp = p => Math.max(0, Math.min(1, p)), art = e => JSON.parse(e.dataset.art);

/* ---------- the big picture on top: it plays as the page scrolls, or drag it ---------- */
const band = $(".ls-band"), ok = P3.ok();
if (ok) {
  const box = $(".q-pc", band), ctl = $(".ls-ctl", band), r = $("input", ctl), dl = $("dl", ctl), sp = P3.pic(band, box, art(band), { p: 0, pad: 1.1 });
  let mine = null, at0 = 0, s = 0, run = 0, then = 0, names = ""; ctl.hidden = false; box.classList.add("live");
  const want = () => mine === null ? .35 + .65 * clamp(s * 1.5) : mine;
  const show = () => { P3.draw(sp); r.value = sp.p * 1000; r.style.setProperty("--p", sp.p * 100 + "%"); const R = P3.say(sp.read || []), key = R.map(x => x[0]).join(); if (key !== names) { names = key; dl.innerHTML = R.map(x => `<div><dt>${x[0]}</dt><dd></dd></div>`).join(""); } all("dd", dl).forEach((e, k) => { const v = String(R[k][1]); if (e.innerHTML !== v) e.innerHTML = v; }); };
  const step = now => { run = 0; const k = CALM ? 1 : 1 - Math.exp(-clamp((now - then) / 1000 * 20) / 20 * (mine === null ? 3.5 : 14)); then = now; const tx = sp.tx || 0, ty = sp.ty || 0, d = Math.abs(want() - sp.p) + Math.abs(tx - sp.x) + Math.abs(ty - sp.y); sp.p += (want() - sp.p) * k; sp.x += (tx - sp.x) * k; sp.y += (ty - sp.y) * k; if (Math.abs(want() - sp.p) < .0015) sp.p = want(); show(); if (d > .002) sp.wake(); };
  sp.wake = () => { if (!run) { if (performance.now() - then > 100) then = performance.now() - 16; run = requestAnimationFrame(step); } };
  const scroll = () => { const b = band.getBoundingClientRect(); s = clamp(-b.top / b.height); if (mine !== null && Math.abs(s - at0) > .12) mine = null; if (b.bottom > 0) sp.wake(); };
  const take = p => { mine = clamp(p); at0 = s; sp.wake(); };
  P3.lean(band, () => sp); r.oninput = () => take(r.value / 1000); addEventListener("scroll", scroll, { passive: true }); scroll();
  let from = null; band.addEventListener("pointerdown", e => { if (e.target.closest("a,label,input") || e.button) return; from = [e.clientX, sp.p]; if (e.pointerType === "mouse") e.preventDefault(); });
  band.addEventListener("pointermove", e => { if (!from) return; if (!band.hasPointerCapture(e.pointerId)) { if (Math.abs(e.clientX - from[0]) < 5) return; band.setPointerCapture(e.pointerId); } take(from[1] + (e.clientX - from[0]) / band.clientWidth * 1.4); });
  ["pointerup", "pointercancel"].forEach(t => band.addEventListener(t, () => { from = null; }));
}

/* ---------- the other pictures are made when they come near, and move while they are in the middle of the screen ---------- */
if (ok) {
  const near = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; near.unobserve(e.target); const c = e.target, a = art(c); if (c.matches(".q-card")) return P3.dress(c, a); c.live = P3.pic(c, $(".q-pc", c), a); P3.lean(c, () => c.live); }), { rootMargin: "400px" });
  all(".tp-pic,.q-card").forEach(c => near.observe(c));
  const middle = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { if (e.target.live) P3.move(e.target.live); } else if (e.target.live && P3.mover() === e.target.live) P3.move(null); }), { rootMargin: "-45% 0px -45% 0px" });
  all(".tp-pic").forEach(c => { middle.observe(c); c.addEventListener("pointerenter", () => c.live && P3.move(c.live)); });
}
all(".q-grid").forEach(g => { const lit = P3.lights([...g.children]); g.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") lit(null); }); });
all("a.q-card").forEach(c => { c.go = () => { location.href = c.href; }; }); // pictures.js fills the screen with the card's colour, then calls this

/* ---------- pictures for single worked examples: each draws into an svg and returns set(p), p from 0 to 1 ---------- */
const NS = "http://www.w3.org/2000/svg", C = { ink: "#0B1236", hot: "#B3230F", soft: "#8A90AC", gold: "#2546E6", fill: "rgba(179,35,15,.18)", water: "rgba(37,70,230,.18)" }; // for the cream example card
const at = (e, o) => { for (const k in o) k === "text" ? e.textContent = o[k] : e.setAttribute(k, o[k]); return e; };
const el = (s, n, o) => { const e = at(document.createElementNS(NS, n), o); s.appendChild(e); return e; };
const lerp = (a, b, p) => a + (b - a) * p;
const INK = { stroke: C.ink, "stroke-width": 3, fill: "none" }, HOT = { ...INK, stroke: C.hot }, SOFT = { stroke: C.soft, "stroke-width": 1.4, fill: "none" }, SOLID = { "stroke-dasharray": "none" };
const line = (s, a, b, c, d, o = SOFT) => el(s, "line", { x1: a, y1: b, x2: c, y2: d, ...o }), dot = (s, c = C.hot, r = 5) => el(s, "circle", { r, fill: c });
const word = (s, x, y, text, fill = C.ink, size = 13, anchor = "middle") => el(s, "text", { x, y, text, fill, "font-size": size, "font-style": "italic", "text-anchor": anchor });
/* graph units to pixels inside a rectangle [left, top, width, height] of the 200 x 120 box */
function axes([x0, x1, y0, y1], [l, t, w, h] = [0, 0, 200, 120]){
  const X = x => l + (x - x0) / (x1 - x0) * w, Y = y => t + h - (y - y0) / (y1 - y0) * h;
  const path = (f, a, b, n = 70) => Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n; return (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(f(x)).toFixed(1); }).join("");
  const area = (hi, lo, a, b) => path(hi, a, b) + path(lo, b, a).replace("M", "L") + "Z";
  return { X, Y, path, area };
}

function cone(s){
  const cx = 84, top = 14, bot = 112, R = 49, w = el(s, "path", { fill: C.water }), e = el(s, "ellipse", { cx, fill: C.water, stroke: C.gold, "stroke-width": 1.3, ...SOLID });
  el(s, "path", { ...INK, d: `M${cx - R} ${top}L${cx} ${bot}L${cx + R} ${top}` }); el(s, "path", { ...INK, d: `M${cx - R} ${top}A${R} 8 0 0 0 ${cx + R} ${top}A${R} 8 0 0 0 ${cx - R} ${top}` });
  const l = line(s, 150, bot, 150, 0, { ...HOT, ...SOLID }), h = word(s, 158, 0, "h", C.hot, 15, "start"), drop = dot(s, C.gold, 2.6);
  return p => { const k = Math.cbrt(lerp(.02, .62, p)), y = bot - (bot - top) * k, r = R * k; w.setAttribute("d", `M${cx - r} ${y}L${cx} ${bot}L${cx + r} ${y}Z`); at(e, { cy: y, rx: r, ry: 7 * k }); l.setAttribute("y2", y); h.setAttribute("y", (y + bot) / 2 + 5); at(drop, { cx, cy: lerp(2, y - 3, p * 9 % 1), opacity: p < 1 ? 1 : 0 }); };
}
function box(s){
  const S = 72, x0 = 10, y0 = 22, g = axes([0, 6.4, 0, 150], [104, 10, 92, 96]);
  el(s, "rect", { x: x0, y: y0, width: S, height: S, ...INK }); const cut = [0, 1, 2, 3].map(() => el(s, "rect", { fill: C.fill, stroke: C.hot, "stroke-width": 1.5, ...SOLID })), n = word(s, x0 + S / 2, 112, "", C.hot);
  line(s, 104, 106, 198, 106); line(s, 104, 8, 104, 106); const V = x => x * (12 - 2 * x) ** 2; el(s, "path", { ...INK, d: g.path(V, 0, 6) }); const d = dot(s), t = word(s, 176, 18, "", C.hot, 12);
  return p => { const x = lerp(.3, 2, p), k = x * S / 12; cut.forEach((c, i) => at(c, { x: x0 + (i % 2 ? S - k : 0), y: y0 + (i > 1 ? S - k : 0), width: k, height: k })); n.textContent = "x = " + x.toFixed(1); at(d, { cx: g.X(x), cy: g.Y(V(x)) }); t.textContent = "V = " + Math.round(V(x)); };
}
/* a flat region on the left with one slice in it; the slice after spinning on the right. o = { view, curves, region, axis, strip(t), R(t), r(t), from, to, k, square } */
const spin = o => s => {
  const g = axes(o.view, [6, 6, 96, 108]), U = o.upright, G = (t, v) => U ? [g.X(v), g.Y(t)] : [g.X(t), g.Y(v)], cx = 154, cy = 58;
  el(s, "path", { fill: C.water, d: g.area(...o.region) }); line(s, 6, g.Y(0), 102, g.Y(0)); line(s, g.X(0), 6, g.X(0), 114);
  o.curves.forEach(([f, a, b], i) => el(s, "path", { ...INK, d: g.path(f, a, b) }));
  if (o.axis !== undefined) U ? line(s, g.X(o.axis), 4, g.X(o.axis), 116, { ...HOT, ...SOLID, "stroke-width": 1.8 }) : line(s, 4, g.Y(o.axis), 104, g.Y(o.axis), { ...HOT, ...SOLID, "stroke-width": 1.8 });
  const strip = line(s, 0, 0, 0, 0, { stroke: C.hot, "stroke-width": 4, ...SOLID }), ring = el(s, "path", { fill: C.water, "fill-rule": "evenodd", stroke: C.ink, "stroke-width": 1.8, ...SOLID }), n = word(s, cx, 116, "", C.hot, 12);
  const circ = r => r < .3 ? "" : `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  return p => { const t = lerp(o.from, o.to, p), [a, b] = o.strip(t), [x1, y1] = G(t, a), [x2, y2] = G(t, b), R = o.R(t) * o.k, r = o.r(t) * o.k; at(strip, { x1, y1, x2, y2 });
    ring.setAttribute("d", o.square ? `M${cx - R / 2} ${cy - R / 2}h${R}v${R}h${-R}Z` : circ(R) + circ(r)); n.textContent = o.square ? "√x · √x" : o.r(1) ? `R = ${o.R(t).toFixed(2)}, r = ${o.r(t).toFixed(2)}` : `R = ${o.R(t).toFixed(2)}`; };
};
const id = x => x, sq = x => x * x, rt = Math.sqrt, O = () => 0, UNDER_ROOT = { view: [-.4, 4.4, -.3, 2.4], curves: [[rt, 0, 4.3]], region: [rt, O, 0, 4], strip: t => [0, rt(t)], R: rt, r: O, from: .1, to: 3.4, k: 24 }, LENS = { view: [-.12, 1.18, -.12, 1.18], curves: [[id, 0, 1.12], [sq, 0, 1.06]], region: [id, sq, 0, 1], strip: t => [t * t, t], R: id, r: sq, axis: 0, from: .12, to: .7, k: 58 };
const washer = spin(LENS);
function cars(s){
  const x0 = 44, y0 = 98; line(s, x0, 4, x0, 118); line(s, 4, y0, 196, y0); const z = line(s, 0, 0, 0, 0, HOT), a = dot(s, C.ink), b = dot(s, C.ink), n = word(s, 0, 0, "", C.hot, 13, "start"), u = word(s, x0 - 9, 0, "", C.ink, 12, "end"), v = word(s, 0, 114, "");
  return p => { const t = lerp(.08, .5, p), x = 80 * t, y = 60 * t, X = x0 + x * 2.7, Y = y0 - y * 2.7; at(a, { cx: x0, cy: Y }); at(b, { cx: X, cy: y0 }); at(z, { x1: x0, y1: Y, x2: X, y2: y0 }); at(n, { x: (x0 + X) / 2 + 8, y: (y0 + Y) / 2 - 4, text: `z = ${Math.round(Math.hypot(x, y))} km` }); at(u, { y: Y + 4, text: Math.round(y) }); at(v, { x: X, text: Math.round(x) }); };
}
function shadow(s){
  const y0 = 104, k = 15; line(s, 4, y0, 196, y0); line(s, 20, y0, 20, y0 - 6 * k, INK); at(dot(s, C.gold, 6), { cx: 20, cy: y0 - 6 * k }); const ray = line(s, 20, y0 - 6 * k, 0, y0, { ...SOFT, stroke: C.gold }), sh = line(s, 0, y0, 0, y0, { ...HOT, ...SOLID, "stroke-width": 5 }), body = line(s, 0, 0, 0, 0, { ...INK, ...SOLID }), head = dot(s, C.ink, 4.5), n = word(s, 0, 118, "s", C.hot, 14), m = word(s, 0, 118, "x", C.ink, 14);
  return p => { const x = lerp(2, 7.4, p) * k, tip = 20 + x * 1.5; at(ray, { x2: tip }); at(sh, { x1: 20 + x, x2: tip }); at(body, { x1: 20 + x, x2: 20 + x, y1: y0, y2: y0 - 2 * k + 6 }); at(head, { cx: 20 + x, cy: y0 - 2 * k + 4 }); n.setAttribute("x", 20 + x * 1.25); m.setAttribute("x", 20 + x / 2); };
}
function rocket(s){
  const y0 = 106, cx = 36, lx = 132; line(s, 4, y0, 196, y0); const sight = line(s, cx, y0, lx, 0, HOT), up = line(s, lx, y0, lx, 0), arc = el(s, "path", { ...HOT, ...SOLID, "stroke-width": 1.8 }), r = el(s, "path", { d: "M0 -14C5 -9 5 -3 4 3H-4C-5 -3 -5 -9 0 -14ZM-4 0L-8 6H-3M4 0L8 6H3", fill: C.ink, stroke: C.ink, "stroke-width": 1.2, ...SOLID }), th = word(s, 0, 0, "θ", C.hot, 14), h = word(s, lx + 12, 0, "h", C.ink, 14); at(dot(s, C.ink, 4.5), { cx, cy: y0 }); word(s, (cx + lx) / 2, 118, "100 m", C.soft, 11);
  return p => { const y = lerp(12, 84, p), a = Math.atan2(y, lx - cx); at(sight, { y2: y0 - y }); at(up, { y2: y0 - y }); r.setAttribute("transform", `translate(${lx} ${y0 - y})`); arc.setAttribute("d", `M${cx + 24} ${y0}A24 24 0 0 0 ${cx + 24 * Math.cos(a)} ${y0 - 24 * Math.sin(a)}`); at(th, { x: cx + 36 * Math.cos(a / 2), y: y0 - 36 * Math.sin(a / 2) + 4 }); h.setAttribute("y", y0 - y / 2 + 4); };
}
function can(s){
  const cx = 62, b = 106, k = 7, side = el(s, "path", INK), top = el(s, "ellipse", { cx, ...INK }), g = axes([1.4, 6.4, 160, 260], [112, 12, 84, 88]), S = r => 2 * Math.PI * r * r + 108 * Math.PI / r; line(s, 110, 102, 198, 102); line(s, 110, 8, 110, 102); el(s, "path", { ...INK, d: g.path(S, 1.62, 5.35) }); const d = dot(s), n = word(s, 154, 116, "", C.hot, 12);
  return p => { const r = lerp(2.05, 3, p), h = 54 / (r * r) * k, w = r * k; side.setAttribute("d", `M${cx - w} ${b - h}V${b}A${w} ${w * .28} 0 0 0 ${cx + w} ${b}V${b - h}`); at(top, { cy: b - h, rx: w, ry: w * .28 }); at(d, { cx: g.X(r), cy: g.Y(S(r)) }); n.textContent = `r = ${r.toFixed(1)}, h = ${(54 / (r * r)).toFixed(1)}`; };
}
function closest(s){
  const g = axes([-.4, 6.2, -.75, 3.2]); line(s, 0, g.Y(0), 200, g.Y(0)); line(s, g.X(0), 0, g.X(0), 120); el(s, "path", { ...INK, d: g.path(rt, 0, 6.2) }); const l = line(s, g.X(4), g.Y(0), 0, 0, HOT), d = dot(s), n = word(s, 60, 16, "", C.hot); at(dot(s, C.ink), { cx: g.X(4), cy: g.Y(0) }); word(s, g.X(4), g.Y(0) + 17, "(4, 0)");
  return p => { const x = lerp(.4, 3.5, p); at(d, { cx: g.X(x), cy: g.Y(rt(x)) }); at(l, { x2: g.X(x), y2: g.Y(rt(x)) }); n.textContent = "D = " + Math.hypot(x - 4, rt(x)).toFixed(2); };
}
function endpoint(s){
  const g = axes([-.4, 5.9, -3.4, 28]), f = x => x ** 3 - 6 * x * x + 9 * x + 1; line(s, 0, g.Y(0), 200, g.Y(0)); el(s, "path", { ...INK, d: g.path(f, 0, 5) }); [0, 5].forEach(x => at(dot(s, C.ink), { cx: g.X(x), cy: g.Y(f(x)) })); const d = dot(s), n = word(s, 0, 0, "", C.hot, 13, "end");
  return p => { const x = 5 * p, y = f(x); at(d, { cx: g.X(x), cy: g.Y(y) }); at(n, { x: g.X(x) + (x < 1.5 ? 34 : -9), y: g.Y(y) - 8, text: y.toFixed(p < 1 ? 1 : 0) }); };
}
const PICS = {
  "related-rates": [cone, cars, shadow, rocket], "optimization": [box, can, closest, endpoint],
  "disk-washer-method": [ spin({ ...UNDER_ROOT, axis: 0 }), washer,
    spin({ ...LENS, view: [-.12, 1.18, -1.15, 1.2], axis: -1, R: t => t + 1, r: t => t * t + 1, k: 27 }),
    spin({ ...LENS, upright: true, strip: t => [t, rt(t)], R: rt, r: id, k: 52 }), spin({ ...UNDER_ROOT, square: true, k: 40 }) ]
}[document.body.dataset.id];
let playing = 0;
function draw(host, make){
  host.textContent = ""; const s = el(host, "svg", { viewBox: "0 0 200 120", "aria-hidden": "true" }), set = make(s); if (CALM) return set(1);
  const run = ++playing, t0 = performance.now() + 250, MS = 3400; set(0);
  requestAnimationFrame(function step(now){ if (run !== playing) return; const p = clamp((now - t0) / MS); set(p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2); if (p < 1) requestAnimationFrame(step); });
}

/* ---------- worked examples: one at a time, one step at a time ---------- */
const rise = e => { if (!CALM) e.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: "ease-out" }); };
const xs = all(".tp-x"); let openX = null;
if (xs.length) {
  const tabs = tag("div", "tp-tabs"); xs[0].before(tabs);
  xs.forEach((x, i) => {
    const b = tag("button", "", $("h3", x).innerHTML), li = all(".tp-work>li", x), pic = $(".tp-xpic", x); tabs.append(b); let k = 1; li.slice(1).forEach(e => { e.hidden = true; });
    const more = tag("button", "ls-btn", UI.step); $(".tp-work", x).after(more); more.onclick = () => { const e = li[k++]; e.hidden = false; rise(e); if (k === li.length) more.remove(); };
    b.onclick = () => { xs.forEach((y, j) => { y.hidden = y !== x; tabs.children[j].setAttribute("aria-pressed", y === x); }); if (pic && PICS) draw(pic, PICS[i]); };
  });
  openX = i => tabs.children[i].click();
  /* the first picture waits until the examples are on the screen */
  xs.forEach((y, j) => { y.hidden = j > 0; tabs.children[j].setAttribute("aria-pressed", !j); });
  const seen = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { seen.disconnect(); const p = $(".tp-xpic", xs[0]); if (p && PICS && !xs[0].hidden) draw(p, PICS[0]); } }, { threshold: .25 }); seen.observe(xs[0]);
}

/* ---------- practice: one question at a time, with a score at the end ---------- */
const quiz = $(".tp-quiz"), qs = all(".tp-q", quiz), foot = tag("div", "tp-qfoot", `<span role="status"></span><button type="button" class="tp-flag">${UI.report}</button><button type="button" class="ls-btn" hidden>${UI.next}</button>`), [count, flag, nx] = foot.children; let now = 0, right = 0; quiz.append(foot);
const openQ = i => { now = i; qs.forEach((q, j) => { q.hidden = j !== i; }); nx.hidden = !qs[i].dataset.done || i === qs.length - 1; count.textContent = qs.every(q => q.dataset.done) ? UI.score.replace("{n}", right).replace("{m}", qs.length) : `${i + 1} / ${qs.length}`; };
qs.forEach((q, i) => { const ol = $("ol", q), det = $("details", q), why = $(".why", q).innerHTML, a = +q.dataset.a, opts = tag("div", "ls-opts"), said = tag("p", "ls-said"); said.setAttribute("role", "status");
  [...ol.children].forEach((li, k) => { const b = tag("button", "ls-btn", li.innerHTML); opts.append(b); b.onclick = () => { const yes = k === a; right += yes; [...opts.children].forEach((x, j) => { x.disabled = true; if (j === a) x.classList.add("yes"); }); if (!yes) b.classList.add("no"); said.innerHTML = `<b>${yes ? UI.yes : UI.no}</b> ${why}`; q.dataset.done = 1; openQ(i); }; });
  ol.replaceWith(opts); det.replaceWith(said); });
nx.onclick = () => { openQ(now + 1); rise(qs[now]); }; openQ(0);

/* ---------- "Report a mistake": the form is on the main site, which reads pc-report, opens it and comes back here afterwards ---------- */
const plain = e => { const c = e.cloneNode(true), put = (q, f) => all(q, c).reverse().forEach(x => { x.textContent = f(x); }), kid = (x, i) => x.children[i] ? x.children[i].textContent : "";
  put(".bd", x => `[${kid(x, 1)} to ${kid(x, 0)}] `); put("sup", x => `^(${x.textContent})`); put("sub", x => `_(${x.textContent})`); put(".rt", x => `(${x.textContent})`); put(".lim", x => `lim(${kid(x, 0)}) `); put(".sum", x => `Σ[${kid(x, 2)} to ${kid(x, 0)}] `); put(".fr", x => `(${kid(x, 0)})/(${kid(x, 1)})`);
  return c.textContent.replace(/\s+/g, " ").trim(); };
const page = location.pathname.replace(/^\//, "").replace(/\.html$/, ""), topic = document.body.dataset.topic, link = $(".tp-report");
const report = r => { try { sessionStorage.setItem("pc-report", JSON.stringify({ topic, ...r })); } catch (e) {} };
link.addEventListener("click", () => report({ id: page, where: "whole page", q: $("h1").textContent }));
flag.onclick = () => { const q = qs[now], a = $(".ls-opts", q).children[q.dataset.a]; report({ id: q.dataset.q || `${page} question ${now + 1}`, where: `page ${page}`, q: plain($(".m", q)), a: q.dataset.done ? plain(a) : "" }); location.href = link.href; };

/* links such as #example-2 and #question-3 */
const open = () => { const i = location.hash.match(/^#(example|question)-(\d+)$/); if (!i) return; const n = i[2] - 1; if (i[1] === "example" && xs[n]) openX(n); else if (i[1] === "question" && qs[n]) openQ(n); else return; $(location.hash).scrollIntoView({ block: "center" }); };
addEventListener("hashchange", open); open();
})();
