/* Swipe cards for the narrower pages (chain-rule.html, related-rates.html, ...), in the style of the lessons in moving.js.
   The cards are already in the page as plain text, so Google and people without JavaScript get everything.
   This file shows them one at a time, draws the moving pictures and marks the quick-check answers. */
(() => {
const deck = document.querySelector(".deck"); if (!deck) return;
const UI = JSON.parse(deck.dataset.ui), CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ================= DRAWING KIT (same box and colors as moving.js) ================= */
const NS = "http://www.w3.org/2000/svg", C = { ink: "#F3ECDD", hot: "#F4604E", soft: "#7083BD", gold: "#E2C58C", fill: "rgba(244,96,78,.20)", water: "rgba(226,197,140,.26)", bg: "#0D1637" };
const at = (e, o) => { for (const k in o) k === "text" ? e.textContent = o[k] : e.setAttribute(k, o[k]); return e; };
const el = (s, n, o) => { const e = at(document.createElementNS(NS, n), o); s.appendChild(e); return e; };
const lerp = (a, b, p) => a + (b - a) * p, clamp = p => Math.max(0, Math.min(1, p));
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

/* ================= PICTURES: each draws into an svg and returns set(p), p from 0 to 1 ================= */
function chain(s){
  const N = [["x", 30], ["u", 100], ["y", 170]].map(([t, x]) => { const c = el(s, "circle", { cx: x, cy: 56, r: 17, ...INK, "stroke-width": 2.4 }); word(s, x, 61, t, C.ink, 17); return c; });
  const A = [[49, "× 6x"], [119, "× 5u⁴"]].map(([x, t]) => [line(s, x, 56, x, 56, HOT), word(s, x + 16, 44, t, C.hot, 11.5), x]);
  const d = dot(s, C.gold, 4.5), end = word(s, 100, 104, "y′ = 5u⁴ · 6x", C.gold, 15);
  return p => { const q = p * 2.5; A.forEach(([l, t, x], i) => { const m = clamp(q - i); l.setAttribute("x2", x + 32 * m); t.style.opacity = clamp(m * 2 - .6); }); at(d, { cx: lerp(30, 170, clamp(q / 2)), cy: 78 }); N.forEach((c, i) => c.setAttribute("stroke", q > i - .15 ? C.gold : C.ink)); end.style.opacity = clamp(q * 2 - 4); };
}
function implicit(s){
  const g = axes([-4.5, 4.5, -2.7, 2.7]); line(s, 0, g.Y(0), 200, g.Y(0)); line(s, g.X(0), 0, g.X(0), 120);
  const P = t => { const a = Math.sqrt(3) * Math.cos(t), b = Math.sin(t); return [a + b, a - b]; };
  el(s, "path", { ...INK, d: Array.from({ length: 121 }, (_, i) => { const [x, y] = P(i * Math.PI / 60); return (i ? "L" : "M") + g.X(x).toFixed(1) + " " + g.Y(y).toFixed(1); }).join("") + "Z" });
  const l = line(s, 0, 0, 0, 0, HOT), d = dot(s), n = word(s, 6, 16, "", C.hot, 12, "start");
  return p => { const t = lerp(-13, -1, p) * Math.PI / 6, [x, y] = P(t), dx = y - 2 * x, dy = 2 * y - x, k = 34 / Math.hypot(dx, dy); // slope = (y − 2x)/(2y − x)
    at(d, { cx: g.X(x), cy: g.Y(y) }); at(l, { x1: g.X(x) - dy * k, y1: g.Y(y) + dx * k, x2: g.X(x) + dy * k, y2: g.Y(y) - dx * k });
    n.textContent = Math.abs(dy) < .12 ? "" : "dy/dx = " + (dx / dy).toFixed(1).replace(/^-?0\.0$/, "0").replace("-", "−"); };
}
function lhopital(s){
  line(s, 0, 60, 200, 60); const a = el(s, "path", HOT), b = el(s, "path", INK), d = dot(s, C.ink); at(d, { cx: 100, cy: 60 }); word(s, 156, 16, "x − 1", C.hot, 13, "end"); word(s, 196, 110, "ln x", C.ink, 13, "end"); word(s, 106, 76, "x = 1", C.soft, 11, "start");
  return p => { const z = .95 * Math.pow(.09, p), P = f => Array.from({ length: 81 }, (_, i) => { const x = 1 + (i / 40 - 1) * z; return (i ? "L" : "M") + i * 2.5 + " " + Math.max(-20, Math.min(140, 60 - f(Math.max(x, .001)) / z * 52)).toFixed(1); }).join(""); a.setAttribute("d", P(x => x - 1)); b.setAttribute("d", P(Math.log)); };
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
function twoAreas(s){
  const a = axes([-.2, 2.2, 0, 1.2], [4, 10, 86, 88]), b = axes([-.3, 5.4, 0, 1.2], [110, 10, 86, 88]), f = x => 2 * x / (x * x + 1), g = u => 1 / u, zero = () => 0;
  const A = el(s, "path", { fill: C.fill }), B = el(s, "path", { fill: C.fill }); line(s, 4, 98, 92, 98); line(s, 110, 98, 198, 98); line(s, a.X(0), 8, a.X(0), 98); line(s, b.X(0), 8, b.X(0), 98);
  el(s, "path", { ...INK, d: a.path(f, 0, 2.1) }); el(s, "path", { ...INK, d: b.path(g, .9, 5.3) }); word(s, 52, 13, "2x/(x² + 1)", C.ink, 11); word(s, 150, 30, "1/u", C.ink, 12);
  const m = word(s, 100, 116, "", C.hot, 13);
  return p => { const x = Math.max(.02, 2 * p), u = x * x + 1; A.setAttribute("d", a.area(f, zero, 0, x)); B.setAttribute("d", b.area(g, zero, 1, u)); m.textContent = Math.log(u).toFixed(2) + "  =  " + Math.log(u).toFixed(2); };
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
function sums(s){
  const g = axes([0, 21, -.3, 4.1]); line(s, 0, g.Y(0), 200, g.Y(0)); at(line(s, 0, g.Y(1.645), 200, g.Y(1.645)), { stroke: C.gold, "stroke-dasharray": "5 4" });
  let a = 0, b = 0; const D = []; for (let n = 1; n <= 20; n++) { a += 1 / n; b += 1 / (n * n); D.push([at(dot(s, C.hot, 3.4), { cx: g.X(n), cy: g.Y(a) }), at(dot(s, C.ink, 3.4), { cx: g.X(n), cy: g.Y(b) }), a, b]); }
  const t = word(s, 6, 16, "", C.hot, 13, "start"), u = word(s, 196, g.Y(1.645) + 22, "", C.ink, 13, "end");
  return p => { const k = Math.max(1, Math.min(20, Math.ceil(p * 20))); D.forEach((q, i) => { q[0].style.opacity = q[1].style.opacity = clamp(p * 20.5 - i); }); t.textContent = `Σ 1/n = ${D[k - 1][2].toFixed(2)}`; u.textContent = `Σ 1/n² = ${D[k - 1][3].toFixed(2)}`; };
}

/* pictures for single worked examples */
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
  "chain-rule": { hook: chain }, "implicit-differentiation": { hook: implicit }, "lhopitals-rule": { hook: lhopital }, "u-substitution": { hook: twoAreas }, "convergence-tests": { hook: sums },
  "related-rates": { hook: cone, ex: [cone, cars, shadow, rocket] },
  "optimization": { hook: box, ex: [box, can, closest, endpoint] },
  "disk-washer-method": { hook: washer, ex: [ spin({ ...UNDER_ROOT, axis: 0 }), washer,
    spin({ ...LENS, view: [-.12, 1.18, -1.15, 1.2], axis: -1, R: t => t + 1, r: t => t * t + 1, k: 27 }),
    spin({ ...LENS, upright: true, strip: t => [t, rt(t)], R: rt, r: id, k: 52 }), spin({ ...UNDER_ROOT, square: true, k: 40 }) ] }
}[deck.dataset.id];
/* small pictures for the tiles of the other three parts */
const TILE = [ null,
  s => { [28, 60, 92].forEach((y, i) => { word(s, 34, y + 5, i + 1 + ".", C.hot, 17); line(s, 54, y, [168, 140, 156][i], y, INK); }); return () => {}; },
  s => { word(s, 100, 67, "(a + b)² = a² + b²", C.ink, 21); line(s, 30, 88, 170, 34, { ...HOT, ...SOLID }); return () => {}; },
  s => { el(s, "circle", { cx: 100, cy: 60, r: 38, ...INK }); el(s, "path", { ...HOT, ...SOLID, "stroke-width": 5, d: "M82 61L95 74L121 45" }); return () => {}; } ];

/* put a picture in host and play it once */
let playing = 0;
function draw(host, make, still){
  host.textContent = ""; const s = el(host, "svg", { viewBox: "0 0 200 120", class: "mini", "aria-hidden": "true" }), set = make(s);
  if (still || CALM) return set(still || 1);
  const run = ++playing, t0 = performance.now() + 250, MS = 3400; set(0);
  requestAnimationFrame(function step(now){ if (run !== playing) return; const p = clamp((now - t0) / MS); set(p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2); if (p < 1) requestAnimationFrame(step); });
}

/* ================= THE DECK ================= */
const cards = [...deck.querySelectorAll(".cd")], part = i => +cards[i].dataset.part, inPart = k => cards.filter(c => +c.dataset.part === k);
const tag = (n, cls, html = "") => { const e = document.createElement(n); e.className = cls; e.innerHTML = html; return e; };
const pk = tag("div", "pk"), bars = tag("div", "bars"), ft = tag("div", "ft", `<button type="button" class="bk">${UI.back}</button><span role="status"></span><button type="button" class="nx">${UI.next}</button>`);
deck.prepend(pk, bars); deck.append(ft); const [bk, count, nx] = ft.children;
UI.parts.forEach((name, k) => { const b = tag("button", "", `<span class="gp"></span><b>${name}</b>`); b.type = "button"; draw(b.firstChild, TILE[k] || PICS.hook, .62); b.onclick = () => go(cards.indexOf(inPart(k)[0]), 1); pk.append(b); });

let now = 0;
function go(i, dir){
  cards[now].classList.remove("now"); now = i; const c = cards[i], mine = inPart(part(i)), k = mine.indexOf(c); c.classList.add("now"); playing++;
  bars.innerHTML = mine.map((_, j) => `<i class="${j <= k ? "on" : ""}"></i>`).join(""); count.textContent = `${k + 1} / ${mine.length}`;
  [...pk.children].forEach((b, j) => b.setAttribute("aria-current", j === part(i)));
  bk.disabled = !i; nx.hidden = i === cards.length - 1;
  const g = c.querySelector(".gp"); if (g) draw(g, c.classList.contains("hook") ? PICS.hook : PICS.ex[+g.dataset.ex]);
  if (dir && !CALM) c.animate([{ transform: `translateX(${dir * 46}px) rotate(${dir * 1.2}deg)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
  // a long card can leave the page scrolled past the top of the next, shorter one
  if (dir && bars.getBoundingClientRect().top < 0) bars.scrollIntoView({ block: "start", behavior: CALM ? "auto" : "smooth" });
}
const next = () => now < cards.length - 1 && go(now + 1, 1), prev = () => now && go(now - 1, -1);
nx.onclick = next; bk.onclick = prev;
document.addEventListener("keydown", e => { if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; if (e.key === "ArrowRight") next(); if (e.key === "ArrowLeft") prev(); });
let x0 = null, y0; deck.addEventListener("pointerdown", e => { x0 = e.target.closest(".cd") && !e.target.closest(".scroll") ? e.clientX : null; y0 = e.clientY; }); deck.addEventListener("pointercancel", () => { x0 = null; });
deck.addEventListener("pointerup", e => { if (x0 === null) return; const d = e.clientX - x0, v = e.clientY - y0; x0 = null; if (Math.abs(d) > 55 && Math.abs(d) > 2 * Math.abs(v)) d < 0 ? next() : prev(); });

/* worked examples open one line at a time */
cards.forEach(c => { const li = [...c.querySelectorAll("ol.work>li")]; if (!li.length) return;
  li.slice(1).forEach(x => { x.hidden = true; }); let k = 1; const b = tag("button", "step", UI.step); b.type = "button"; c.querySelector(".in").append(b);
  b.onclick = () => { const x = li[k++]; x.hidden = false; if (k === li.length) b.remove(); if (!CALM) x.animate([{ opacity: 0, transform: "translateX(-14px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "ease-out" }); }; });

/* quick check: the list of choices becomes buttons */
let right = 0; const asks = cards.filter(c => c.dataset.a), score = deck.querySelector(".score");
asks.forEach(c => { const ol = c.querySelector("ol"), det = c.querySelector("details"), why = det.querySelector(".why").innerHTML, a = +c.dataset.a, opts = tag("div", "opts"), tell = tag("p", "tell"); tell.setAttribute("role", "status");
  [...ol.children].forEach((li, k) => { const b = tag("button", "", li.innerHTML); b.type = "button"; opts.append(b); b.onclick = () => { const ok = k === a; right += ok; [...opts.children].forEach((x, j) => { x.disabled = true; if (j === a) x.className = "yes"; }); if (!ok) b.className = "no"; tell.innerHTML = `<b>${ok ? UI.yes : UI.no}</b> ${why}`; c.dataset.done = 1;
    if (asks.every(q => q.dataset.done)) score.textContent = UI.score.replace("{n}", right).replace("{m}", asks.length); }; });
  ol.replaceWith(opts); det.replaceWith(tell); });

const open = () => { const i = cards.findIndex(c => c.id && "#" + c.id === location.hash); if (i >= 0) go(i, 0); };
addEventListener("hashchange", open); go(0, 0); open();
})();
