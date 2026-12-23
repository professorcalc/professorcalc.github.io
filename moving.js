/* Moving pictures for the home page and the swipe-card lessons.
   Loaded after the main script in index.html and uses its data (LESSONS, sections) and helpers (L, N, t, fx, TG).
   If GSAP cannot load, the plain lesson list in index.html stays. */
(() => {
if (!window.gsap || !window.ScrollTrigger || !window.DrawSVGPlugin) return;
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);
const tr = (en, mn) => L(N(en, mn));

/* ================= DRAWING KIT ================= */
const CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const $id = i => document.getElementById(i);
const NS = "http://www.w3.org/2000/svg";
const sv = (n, a = {}, par) => { const e = document.createElementNS(NS, n); for (const k in a) k === "text" ? e.textContent = a[k] : e.setAttribute(k, a[k]); if (par) par.appendChild(e); return e; };
const lerp = (a, b, p) => a + (b - a) * p, clamp01 = p => Math.max(0, Math.min(1, p));
function plot(svg, W, H, x0, x1, y0, y1){
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const X = x => (x - x0) / (x1 - x0) * W, Y = y => H - (y - y0) / (y1 - y0) * H;
  const path = (f, a = x0, b = x1, n = 90) => { let d = ""; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; d += (i ? "L" : "M") + X(x).toFixed(1) + " " + Y(Math.max(y0 - 9, Math.min(y1 + 9, f(x)))).toFixed(1); } return d; };
  return { X, Y, path, W, H };
}
/* five small moving drawings, one per topic. Each returns set(p), p from 0 to 1 */
const MINI = {
  limits(svg, c){
    const g = plot(svg, 200, 120, -2, 2, -.5, 2.3), f = x => 1.1 + .5 * x + .12 * x * x;
    sv("path", { d: g.path(f), fill: "none", stroke: c.ink, "stroke-width": 2.6 }, svg);
    const v = sv("line", { x1: g.X(0), x2: g.X(0), y1: g.Y(f(0)) + 7, y2: 120, stroke: c.soft, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, svg);
    sv("circle", { cx: g.X(0), cy: g.Y(f(0)), r: 6, fill: c.bg, stroke: c.ink, "stroke-width": 2.6 }, svg);
    const a = sv("circle", { r: 5.5, fill: c.hot }, svg), b = sv("circle", { r: 5.5, fill: c.hot }, svg);
    return p => { const d = lerp(1.75, .26, p); [[a, -d], [b, d]].forEach(([e, x]) => { e.setAttribute("cx", g.X(x)); e.setAttribute("cy", g.Y(f(x))); }); v.style.opacity = p; };
  },
  derivatives(svg, c){
    const g = plot(svg, 200, 120, -2.2, 2.2, -2, 2), f = x => .55 * x * x * x - 1.3 * x, d = x => 1.65 * x * x - 1.3;
    sv("path", { d: g.path(f), fill: "none", stroke: c.ink, "stroke-width": 2.6 }, svg);
    const l = sv("line", { stroke: c.hot, "stroke-width": 2.6, "stroke-linecap": "round" }, svg), o = sv("circle", { r: 5.5, fill: c.hot }, svg);
    return p => { const x = lerp(-1.75, .89, p), m = d(x), k = 1 / Math.hypot(1, m * .66), h = 1.15 * k; o.setAttribute("cx", g.X(x)); o.setAttribute("cy", g.Y(f(x))); l.setAttribute("x1", g.X(x - h)); l.setAttribute("y1", g.Y(f(x) - m * h)); l.setAttribute("x2", g.X(x + h)); l.setAttribute("y2", g.Y(f(x) + m * h)); };
  },
  integrals(svg, c){
    const g = plot(svg, 200, 120, -.3, 4.3, -.15, 2.7), f = x => 1.2 + .75 * Math.sin(1.35 * x) + .16 * x;
    const bars = sv("g", { fill: c.fill, stroke: c.hot, "stroke-width": 1.4 }, svg);
    sv("path", { d: g.path(f), fill: "none", stroke: c.ink, "stroke-width": 2.6 }, svg);
    sv("line", { x1: 0, x2: 200, y1: g.Y(0), y2: g.Y(0), stroke: c.ink, "stroke-width": 1.4 }, svg);
    let last = 0;
    return p => { const n = Math.round(lerp(4, 22, p * p)); if (n === last) return; last = n; bars.textContent = ""; const w = 4 / n; for (let i = 0; i < n; i++) { const y = f((i + .5) * w); sv("rect", { x: g.X(i * w), y: g.Y(y), width: g.X(w) - g.X(0), height: g.Y(0) - g.Y(y) }, bars); } };
  },
  applications(svg, c){
    svg.setAttribute("viewBox", "0 0 200 120");
    const r = t => 27 + 17 * Math.sin(t * 4.4 - .5), P = (t, a) => [28 + t * 144 + r(t) * .26 * Math.cos(a), 60 - r(t) * Math.sin(a)];
    const shell = sv("g", { fill: "none", stroke: c.soft, "stroke-width": 1.3 }, svg), rings = sv("g", { fill: "none", stroke: c.hot, "stroke-width": 1.5 }, svg);
    sv("line", { x1: 8, x2: 192, y1: 60, y2: 60, stroke: c.soft, "stroke-width": 1.3, "stroke-dasharray": "5 4" }, svg);
    const prof = sv("path", { fill: "none", stroke: c.ink, "stroke-width": 2.8 }, svg);
    const line = a => { let d = ""; for (let i = 0; i <= 30; i++) { const q = P(i / 30, a); d += (i ? "L" : "M") + q.map(n => n.toFixed(1)).join(" "); } return d; };
    const ls = Array.from({ length: 12 }, () => sv("path", {}, shell)), rs = Array.from({ length: 7 }, () => sv("path", {}, rings));
    prof.setAttribute("d", line(Math.PI / 2));
    return p => { const A = Math.PI * 2 * Math.max(p, .001); ls.forEach((l, i) => l.setAttribute("d", line(Math.PI / 2 + A * (i + 1) / 12))); rs.forEach((l, i) => { let d = ""; for (let k = 0; k <= 40; k++) { const q = P(i / 6, Math.PI / 2 + A * k / 40); d += (k ? "L" : "M") + q.map(n => n.toFixed(1)).join(" "); } l.setAttribute("d", d); }); };
  },
  series(svg, c){
    const g = plot(svg, 200, 120, -6.6, 6.6, -2, 2), fact = n => n < 2 ? 1 : n * fact(n - 1);
    sv("path", { d: g.path(Math.sin), fill: "none", stroke: c.ink, "stroke-width": 2.6 }, svg);
    const T = n => x => { let s = 0; for (let k = 0; k <= n; k++) s += (k % 2 ? -1 : 1) * x ** (2 * k + 1) / fact(2 * k + 1); return s; };
    const l = sv("path", { fill: "none", stroke: c.hot, "stroke-width": 2.6 }, svg);
    return p => { const q = p * 5.999, n = Math.floor(q), a = T(n), b = T(n + 1), m = q - n; l.setAttribute("d", g.path(x => lerp(a(x), b(x), m), -6.6, 6.6, 120)); };
  }
};
const PAPER = { ink: "#16233A", hot: "#B23A32", soft: "#8C8069", fill: "rgba(178,58,50,.16)", bg: "#F1E9D8" };
const played = new Set();
/* draw a topic's picture in host. It moves once per visit, and again on hover or keyboard focus of its link */
window.topicPic = (host, link, id, i) => {
  const set = MINI[id](sv("svg", { class: "mini", "aria-hidden": "true", preserveAspectRatio: /limits|deriv|series/.test(id) ? "xMidYMid slice" : "xMidYMid meet" }, host), PAPER), s = { p: 1 };
  set(1); if (CALM) return;
  const go = d => gsap.fromTo(s, { p: 0 }, { p: 1, duration: 2.6, delay: d, ease: "power2.inOut", overwrite: true, onUpdate: () => set(s.p) });
  if (!played.has(id)) { set(0); const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); played.add(id); go(i * .22); }, { threshold: .4 }); io.observe(host); }
  link.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && s.p === 1) go(0); });
  link.addEventListener("focus", () => { if (s.p === 1) go(0); });
};

/* ================= ONE PICTURE PER LESSON ================= */
/* each picture draws into an svg and returns set(p), with p from 0 to 1 */
const HOT = { stroke: PAPER.hot, "stroke-width": 3, "stroke-linecap": "round", fill: "none" }, INK = { stroke: PAPER.ink, "stroke-width": 3, fill: "none" }, SOFT = { stroke: PAPER.soft, "stroke-width": 1.4, fill: "none" };
const at = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); }, ptAt = (s, r = 5.5, c = PAPER.hot) => sv("circle", { r, fill: c }, s);
/* a line through (x, y) with slope m, L pixels long on each side */
const slopeLine = (g, l, x, y, m, L) => { const k = m * (g.Y(0) - g.Y(1)) / (g.X(1) - g.X(0)), h = L / Math.hypot(1, k); at(l, { x1: g.X(x) - h, x2: g.X(x) + h, y1: g.Y(y) + k * h, y2: g.Y(y) - k * h }); };
const DPIC = [
  s => { const g = plot(s, 200, 120, -1, 3.2, -1.2, 9), f = x => x * x; sv("path", { d: g.path(f), ...INK }, s); const l = sv("line", HOT, s), a = ptAt(s, 5.5, PAPER.ink), b = ptAt(s); at(a, { cx: g.X(1), cy: g.Y(1) }); return p => { const h = 1.9 * (1 - p); at(b, { cx: g.X(1 + h), cy: g.Y(f(1 + h)) }); slopeLine(g, l, 1 + h / 2, (1 + f(1 + h)) / 2, 2 + h, 58); }; },
  s => { const g = plot(s, 200, 120, -2.6, 2.6, -4.6, 5.4), f = x => x * x; sv("line", { x1: 0, x2: 200, y1: g.Y(0), y2: g.Y(0), ...SOFT }, s); sv("path", { d: g.path(f), ...INK }, s); const d = sv("path", HOT, s), t = sv("line", { ...SOFT, "stroke-width": 2.4 }, s), a = ptAt(s, 5, PAPER.ink), b = ptAt(s); return p => { const x = lerp(-2.1, 2.1, p); d.setAttribute("d", g.path(q => 2 * q, -2.3, x, 2)); at(a, { cx: g.X(x), cy: g.Y(f(x)) }); at(b, { cx: g.X(x), cy: g.Y(2 * x) }); slopeLine(g, t, x, f(x), 2 * x, 26); }; },
  s => { s.setAttribute("viewBox", "0 0 200 120"); const W = 88, H = 62, x = 28, y = 100, a = sv("rect", { fill: PAPER.fill, stroke: PAPER.hot, "stroke-width": 1.6 }, s), b = sv("rect", { fill: PAPER.fill, stroke: PAPER.hot, "stroke-width": 1.6 }, s); sv("rect", { x, y: y - H, width: W, height: H, fill: "#fff", ...INK, "fill-opacity": 1 }, s).setAttribute("fill", "#FFFDF6"); const T = (x, y, t, c = PAPER.ink) => sv("text", { x, y, "font-size": 15, "font-style": "italic", "text-anchor": "middle", fill: c, text: t }, s); T(x + W / 2, y + 15, "u"); T(x - 13, y - H / 2 + 5, "v"); const k = T(x + W / 2, 0, "u · dv", PAPER.hot), n = T(0, y - H / 2 + 5, "v · du", PAPER.hot); return p => { const du = 30 * p, dv = 22 * p; at(a, { x, y: y - H - dv, width: W, height: dv }); at(b, { x: x + W, y: y - H, width: du, height: H }); k.setAttribute("y", y - H - dv / 2 + 5); n.setAttribute("x", x + W + du + 25); k.style.opacity = n.style.opacity = clamp01(p * 3 - 1.6); }; },
  s => { s.setAttribute("viewBox", "0 0 200 120"); const gear = (cx, cy, r, n, c) => { let d = ""; for (let i = 0; i < n * 4; i++) { const a = Math.PI * 2 * (i - .5) / (n * 4), q = i % 4 < 2 ? r + 4 : r - 4; d += (i ? "L" : "M") + (q * Math.cos(a)).toFixed(1) + " " + (q * Math.sin(a)).toFixed(1); } const o = sv("g", {}, s); sv("path", { d: d + "Z", fill: "#FFFDF6", stroke: c, "stroke-width": 2.6, "stroke-linejoin": "round" }, o); sv("line", { x1: 0, y1: 0, x2: 0, y2: -r + 8, stroke: c, "stroke-width": 3.4, "stroke-linecap": "round" }, o); sv("circle", { r: 4, fill: c }, o); return a => o.setAttribute("transform", `translate(${cx} ${cy}) rotate(${a})`); }; const A = gear(76, 62, 45, 24, PAPER.ink), B = gear(136, 62, 15, 8, PAPER.hot); return p => { A(p * 360); B(-p * 1080 + 22.5); }; },
  s => { const g = plot(s, 200, 120, -10, 10, -6, 6); sv("line", { x1: 0, x2: 200, y1: 60, y2: 60, ...SOFT }, s); sv("line", { x1: 100, x2: 100, y1: 0, y2: 120, ...SOFT }, s); sv("circle", { cx: 100, cy: 60, r: 44, ...INK }, s); const r = sv("line", { ...SOFT, x1: 100, y1: 60 }, s), l = sv("line", HOT, s), d = ptAt(s); return p => { const a = lerp(2.75, Math.PI / 2, p), x = 100 + 44 * Math.cos(a), y = 60 - 44 * Math.sin(a); at(d, { cx: x, cy: y }); at(r, { x2: x, y2: y }); at(l, { x1: x - 40 * Math.sin(a), y1: y - 40 * Math.cos(a), x2: x + 40 * Math.sin(a), y2: y + 40 * Math.cos(a) }); }; },
  s => { const g = plot(s, 200, 120, -1.5, 6.5, -.6, 4.2), f = x => .35 * x * x, q = x => Math.sqrt(Math.max(0, x) / .35); sv("line", { x1: g.X(-.6), y1: g.Y(-.6), x2: g.X(4.2), y2: g.Y(4.2), ...SOFT, "stroke-dasharray": "5 4" }, s); sv("path", { d: g.path(f, 0, 3.6), ...INK }, s); sv("path", { d: g.path(q, 0, 6.5, 160), ...INK, stroke: PAPER.soft }, s); const l = sv("line", HOT, s), k = sv("line", HOT, s), t = sv("line", { ...SOFT, "stroke-dasharray": "3 4" }, s), a = ptAt(s), b = ptAt(s); return p => { const x = lerp(.8, 2.857, p), m = .7 * x; at(a, { cx: g.X(x), cy: g.Y(f(x)) }); at(b, { cx: g.X(f(x)), cy: g.Y(x) }); at(t, { x1: g.X(x), y1: g.Y(f(x)), x2: g.X(f(x)), y2: g.Y(x) }); slopeLine(g, l, x, f(x), m, 28); slopeLine(g, k, f(x), x, 1 / m, 28); }; },
  s => { s.setAttribute("viewBox", "0 0 200 120"); sv("line", { x1: 0, x2: 200, y1: 60, y2: 60, ...SOFT }, s); sv("line", { x1: 100, x2: 100, y1: 0, y2: 120, ...SOFT }, s); const a = sv("path", HOT, s), b = sv("path", INK, s), c = sv("circle", { cx: 100, cy: 60, r: 5.5, fill: "#F9F4E9", stroke: PAPER.ink, "stroke-width": 2.6 }, s); return p => { const z = lerp(2.4, .24, Math.sqrt(p)), Y = v => 60 - Math.max(-9, Math.min(9, v / z)) * 54 * Math.min(1, .55 + .1 / z), P = f => { let d = ""; for (let i = 0; i <= 80; i++) { const x = (i / 40 - 1) * z; d += (i ? "L" : "M") + (i * 2.5) + " " + Y(f(x)).toFixed(1); } return d; }; a.setAttribute("d", P(x => Math.sin(3 * x))); b.setAttribute("d", P(x => x)); }; }
];
const txt = (s, x, y, t, size = 15, fill = PAPER.ink, anchor = "middle") => sv("text", { x, y, "font-size": size, "font-style": "italic", "text-anchor": anchor, fill, text: t }, s);
const hline = (g, s, y = 0) => sv("line", { x1: 0, x2: 200, y1: g.Y(y), y2: g.Y(y), ...SOFT }, s), vline = (g, s, x = 0) => sv("line", { x1: g.X(x), x2: g.X(x), y1: 0, y2: 120, ...SOFT }, s);
const put = (e, g, x, y) => at(e, { cx: g.X(x), cy: g.Y(y) }), under = (g, f, a, b) => g.path(f, a, b, 60) + `L${g.X(b)} ${g.Y(0)}L${g.X(a)} ${g.Y(0)}Z`, FILL = { fill: PAPER.fill, stroke: "none" };
const box0 = s => s.setAttribute("viewBox", "0 0 200 120");
const mini = k => s => MINI[k](s, { ...PAPER, bg: "#F9F4E9" });
const PICS = { derivatives: DPIC,
 limits: [ mini("limits"),
  s => { box0(s); const a = sv("g", {}, s), T = (x, y, t, c) => txt(a, x, y, t, 23, c); T(62, 50, "(x − 3)", PAPER.hot); const k = txt(s, 137, 50, "(x + 3)", 23); T(100, 88, "(x − 3)", PAPER.hot); const bar = sv("line", { x1: 18, x2: 182, y1: 62, y2: 62, ...INK, "stroke-width": 2 }, a), c = [[28, 57, 94, 34], [66, 95, 134, 72]].map(q => sv("line", { x1: q[0], y1: q[1], ...HOT }, a)); return p => { [[28, 57, 94, 34], [66, 95, 134, 72]].forEach((q, i) => { const m = clamp01(p * 4 - i * .9); at(c[i], { x2: lerp(q[0], q[2], m), y2: lerp(q[1], q[3], m), opacity: m ? 1 : 0 }); }); const m = clamp01(p * 2.4 - 1.4); a.style.opacity = 1 - m; k.setAttribute("transform", `translate(${-37 * m} ${18 * m})`); }; },
  s => { const g = plot(s, 200, 120, 0, 12, 0, 4), f = x => 3 * x / (x + 1.1); sv("line", { x1: 0, x2: 200, y1: g.Y(3), y2: g.Y(3), ...HOT, "stroke-width": 2, "stroke-dasharray": "6 5" }, s); const c = sv("path", INK, s), d = ptAt(s); return p => { const x = lerp(.4, 11.6, p); c.setAttribute("d", g.path(f, 0, x)); put(d, g, x, f(x)); }; },
  s => { const g = plot(s, 200, 120, -2, 2, -1, 3), a = x => .9 + .45 * x, b = x => .9 + .3 * x * x; sv("path", { d: g.path(a, -2, 0), ...INK }, s); const r = sv("path", HOT, s), d = ptAt(s), v = sv("line", { ...SOFT, "stroke-dasharray": "4 4" }, s); return p => { const h = 1.15 * (1 - p); r.setAttribute("d", g.path(x => b(x) + h, 0, 2)); put(d, g, 0, .9 + h); at(v, { x1: 100, x2: 100, y1: g.Y(.9), y2: g.Y(.9 + h) }); }; },
  s => { const g = plot(s, 200, 120, -1, 1, -1, 1), f = x => x ? x * x * Math.sin(5 / x) : 0; sv("path", { d: g.path(x => x * x), ...INK }, s); sv("path", { d: g.path(x => -x * x), ...INK }, s); const a = sv("path", { ...HOT, "stroke-width": 2 }, s), b = sv("path", { ...HOT, "stroke-width": 2 }, s), d = ptAt(s), e = ptAt(s); return p => { const x = 1 - p * .985; a.setAttribute("d", g.path(f, x, 1, 220)); b.setAttribute("d", g.path(f, -1, -x, 220)); put(d, g, x, f(x)); put(e, g, -x, f(-x)); }; } ],
 applications: [
  s => { const g = plot(s, 200, 120, -.2, 4, -1.4, 5), f = t => .3 * t * t; hline(g, s); const c = sv("path", INK, s), d = ptAt(s), l = sv("line", HOT, s), car = sv("g", {}, s); sv("line", { x1: 0, x2: 200, y1: 117, y2: 117, ...SOFT, "stroke-dasharray": "8 6" }, s); sv("path", { d: "M0 -5 V-9 L6 -10 L10 -16 H20 L25 -10 L31 -9 V-5 Z", fill: PAPER.hot }, car); [8, 23].forEach(x => sv("circle", { cx: x, cy: -5, r: 3.6, fill: PAPER.ink }, car)); return p => { const t = 3.8 * p; c.setAttribute("d", g.path(f, 0, Math.max(t, .01))); put(d, g, t, f(t)); slopeLine(g, l, t, f(t), .6 * t, 26); car.setAttribute("transform", `translate(${6 + p * p * 156} 117)`); }; },
  s => { box0(s); sv("path", { d: "M52 6 V108 H190", ...INK }, s); const l = sv("line", { ...HOT, "stroke-width": 5 }, s), a = ptAt(s, 5, PAPER.ink), b = ptAt(s, 5, PAPER.ink), t1 = txt(s, 38, 0, "y"), t2 = txt(s, 0, 119, "x", 14); return p => { const x = lerp(32, 88, p), y = Math.sqrt(9604 - x * x); at(l, { x1: 52, y1: 108 - y, x2: 52 + x, y2: 108 }); at(a, { cx: 52, cy: 108 - y }); at(b, { cx: 52 + x, cy: 108 }); t1.setAttribute("y", 112 - y / 2); t2.setAttribute("x", 52 + x / 2); }; },
  s => { box0(s); const c = sv("path", INK, s), l = sv("path", { ...HOT, "stroke-width": 2.4 }, s), d = ptAt(s); at(d, { cx: 100, cy: 60 }); return p => { const w = 3.9 * Math.pow(.09, p), P = f => { let q = ""; for (let i = 0; i <= 80; i++) { const x = 4 + (i / 40 - 1) * w; q += (i ? "L" : "M") + i * 2.5 + " " + (60 - (f(x) - 2) / (w * .32) * 60).toFixed(1); } return q; }; c.setAttribute("d", P(x => Math.sqrt(Math.max(0, x)))); l.setAttribute("d", P(x => 2 + (x - 4) / 4)); }; },
  s => { const g = plot(s, 200, 120, -.4, 5.6, -.6, 4.4), f = x => 2 * x - .3 * x * x; sv("path", { d: g.path(f, 0, 5), ...INK }, s); sv("line", { x1: g.X(0), y1: g.Y(0), x2: g.X(5), y2: g.Y(2.5), stroke: PAPER.soft, "stroke-width": 2.4, "stroke-dasharray": "6 4" }, s); [[0, 0], [5, 2.5]].forEach(q => put(ptAt(s, 5, PAPER.ink), g, ...q)); const l = sv("line", HOT, s), d = ptAt(s); return p => { const x = lerp(.5, 2.5, p); put(d, g, x, f(x)); slopeLine(g, l, x, f(x), 2 - .6 * x, 48); }; },
  s => { const g = plot(s, 200, 120, -2.3, 2.3, -2.2, 2.2), f = x => .35 * x * x * x - 1.1 * x; sv("path", { d: g.path(f, -2.3, 0), ...INK }, s); sv("path", { d: g.path(f, 0, 2.3), ...INK, stroke: PAPER.soft }, s); const l = sv("line", HOT, s), d = ptAt(s), r = sv("circle", { r: 11, fill: "none", stroke: PAPER.hot, "stroke-width": 2 }, s); put(r, g, 0, 0); return p => { const x = lerp(-2, 0, p); put(d, g, x, f(x)); slopeLine(g, l, x, f(x), 1.05 * x * x - 1.1, 40); r.style.opacity = clamp01(p * 6 - 5); }; },
  s => { box0(s); const r = sv("rect", { ...FILL, stroke: PAPER.hot, "stroke-width": 3 }, s), X = x => 112 + x * 4, Y = a => 102 - a * .8; sv("path", { d: "M112 14 V102 H196", ...SOFT }, s); const c = sv("path", INK, s), d = ptAt(s), n = txt(s, 50, 116, "", 13); return p => { const x = lerp(2, 10, p), w = x * 4.4, h = (20 - x) * 4.4; at(r, { x: 50 - w / 2, y: 58 - h / 2, width: w, height: h }); let q = ""; for (let i = 0; i <= 40; i++) { const v = i / 2; q += (i ? "L" : "M") + X(v) + " " + Y(v * (20 - v)); } c.setAttribute("d", q); at(d, { cx: X(x), cy: Y(x * (20 - x)) }); n.textContent = `${tr("area", "талбай")} ${Math.round(x * (20 - x))}`; }; },
  s => { const g = plot(s, 200, 120, -3, 3, -1.8, 1.8), F = sv("g", { stroke: PAPER.soft, "stroke-width": 1.8, "stroke-linecap": "round" }, s); for (let x = -2.75; x < 3; x += .5) for (let y = -1.6; y < 1.8; y += .4) slopeLine(g, sv("line", {}, F), x, y, -x * y * .8, 5.5); const f = x => 1.5 * Math.exp(-.4 * x * x), c = sv("path", HOT, s), d = ptAt(s); return p => { const x = lerp(-2.9, 2.9, p); c.setAttribute("d", g.path(f, -3, x)); put(d, g, x, f(x)); }; },
  mini("applications") ],
 integrals: [ mini("integrals"),
  s => { const g = plot(s, 200, 120, -.2, 4.2, -3.1, 3), f = x => 1.4 + .8 * Math.sin(1.6 * x), A = x => 1.4 * x + .5 * (1 - Math.cos(1.6 * x)); const u = sv("path", FILL, s); sv("path", { d: g.path(f, 0, 4), ...INK }, s); hline(g, s); sv("line", { x1: 0, x2: 200, y1: 117, y2: 117, ...SOFT }, s); const c = sv("path", HOT, s), v = sv("line", { ...HOT, "stroke-width": 2 }, s), d = ptAt(s); return p => { const x = 4 * Math.max(p, .004), Y = q => A(q) * .4 - 2.95; u.setAttribute("d", under(g, f, 0, x)); c.setAttribute("d", g.path(Y, 0, x)); at(v, { x1: g.X(x), x2: g.X(x), y1: g.Y(0), y2: g.Y(f(x)) }); put(d, g, x, Y(x)); }; },
  s => { const g = plot(s, 200, 120, -2.6, 2.6, -2.4, 5), f = x => .7 * x * x; [-2, -1, 0, 1, 2, 3].forEach(k => sv("path", { d: g.path(x => f(x) + k), ...SOFT }, s)); const c = sv("path", HOT, s), l = sv("line", { ...INK, "stroke-width": 2.4 }, s), d = ptAt(s, 5, PAPER.ink); return p => { const k = lerp(-2, 3, p); c.setAttribute("d", g.path(x => f(x) + k)); put(d, g, 1, .7 + k); slopeLine(g, l, 1, .7 + k, 1.4, 30); }; },
  s => { box0(s); const a = sv("g", {}, s), t = (x, y, w, c, par = a) => txt(par, x, y, w, 25, c); t(18, 50, "∫"); t(42, 48, "2x", PAPER.hot); t(76, 48, "cos("); const i = t(112, 48, "x²", PAPER.hot); t(130, 48, ")"); t(155, 48, "dx", PAPER.hot); const r = sv("circle", { cx: 112, cy: 40, r: 15, ...HOT, "stroke-width": 2 }, s), b = sv("g", {}, s); t(44, 98, "∫", undefined, b); t(78, 96, "cos(", undefined, b); const u = t(108, 96, "u", PAPER.hot, s); t(121, 96, ")", undefined, b); t(146, 96, "du", PAPER.hot, b); return p => { const m = clamp01(p * 3), n = clamp01(p * 2.4 - .9); r.setAttribute("stroke-dasharray", `${m * 95} 95`); u.setAttribute("transform", `translate(${4 * (1 - n)} ${-48 * (1 - n)})`); u.style.opacity = n ? 1 : 0; b.style.opacity = clamp01(p * 3 - 2); }; },
  s => { box0(s); const x = 38, y = 104, W = 124, H = 88, f = q => Math.pow(q, 1.7); const lo = sv("path", { fill: "rgba(22,35,58,.13)" }, s), hi = sv("path", FILL, s); let c = ""; for (let i = 0; i <= 40; i++) c += `L${x + W * i / 40} ${y - H * f(i / 40)}`; lo.setAttribute("d", `M${x} ${y}${c}L${x + W} ${y}Z`); hi.setAttribute("d", `M${x} ${y}${c}L${x} ${y - H}Z`); sv("path", { d: "M" + c.slice(1), ...INK }, s); sv("rect", { x, y: y - H, width: W, height: H, ...INK, "stroke-width": 2 }, s); const n = txt(s, 82, 45, "∫ v du", 16, PAPER.hot), m = txt(s, 128, 92, "∫ u dv", 16), g = sv("g", {}, s); g.append(hi, n); return p => { g.setAttribute("transform", `translate(${-26 * p} ${-10 * p})`); g.style.opacity = 1 - .45 * p; m.style.opacity = .35 + .65 * p; }; },
  s => { const g = plot(s, 200, 120, 0, 12, -.25, 2.4), f = x => 2 / (x * x) * 1.05; const u = sv("path", FILL, s); hline(g, s); sv("path", { d: g.path(f, .85, 12, 200), ...INK }, s); const v = sv("line", { ...HOT, "stroke-width": 2 }, s), t = txt(s, 126, 46, "", 17, PAPER.hot); return p => { const x = lerp(1.05, 11.8, p); u.setAttribute("d", under(g, f, 1, x)); at(v, { x1: g.X(x), x2: g.X(x), y1: g.Y(0) + 5, y2: g.Y(f(x)) - 5 }); t.textContent = tr("area", "талбай") + " = " + (1 - 1 / x).toFixed(2); }; } ],
 series: [
  s => { box0(s); const S = 104, x0 = 48, y0 = 8, R = []; let x = x0, y = y0, w = S, h = S; for (let i = 0; i < 8; i++) { if (i % 2) { R.push([x, y, w, h / 2]); y += h / 2; h /= 2; } else { R.push([x, y, w / 2, h]); x += w / 2; w /= 2; } } const r = R.map((q, i) => sv("rect", { x: q[0], y: q[1], width: q[2], height: q[3], fill: i % 2 ? "rgba(178,58,50,.34)" : "rgba(178,58,50,.18)", stroke: PAPER.hot, "stroke-width": 1.4 }, s)); sv("rect", { x: x0, y: y0, width: S, height: S, ...INK }, s); ["1/2", "1/4", "1/8"].forEach((t, i) => txt(r[i].parentNode, R[i][0] + R[i][2] / 2, R[i][1] + R[i][3] / 2 + 5, t, i ? 14 : 17)); return p => r.forEach((e, i) => e.style.opacity = clamp01(p * 8.2 - i)); },
  s => { const g = plot(s, 200, 120, 0, 21, -.3, 4.1); hline(g, s); sv("line", { x1: 0, x2: 200, y1: g.Y(1.645), y2: g.Y(1.645), ...SOFT, "stroke-dasharray": "5 4" }, s); let a = 0, b = 0; const D = []; for (let n = 1; n <= 20; n++) { a += 1 / n; b += 1 / (n * n); const q = ptAt(s, 3.6), r = ptAt(s, 3.6, PAPER.ink); put(q, g, n, a); put(r, g, n, b); D.push([q, r]); } txt(s, 58, 22, "Σ 1/n", 16, PAPER.hot); txt(s, 160, g.Y(1.645) + 22, "Σ 1/n²", 16); return p => D.forEach((q, i) => q.forEach(e => e.style.opacity = clamp01(p * 20.5 - i))); },
  mini("series"),
  s => { const g = plot(s, 200, 120, -2, 2, -1.2, 5), f = x => 1 / (1 - x); sv("rect", { x: g.X(-1), y: 0, width: 100, height: 120, ...FILL }, s); hline(g, s); [-1, 1].forEach(x => at(vline(g, s, x), { "stroke-dasharray": "5 4" })); sv("path", { d: g.path(f, -2, .97, 140), ...INK }, s); const c = sv("path", HOT, s), P = n => x => { let q = 0; for (let k = 0; k <= n; k++) q += x ** k; return q; }; return p => { const q = 1 + p * 8.999, n = Math.floor(q), a = P(n), b = P(n + 1); c.setAttribute("d", g.path(x => lerp(a(x), b(x), q - n), -2, 2, 160)); }; },
  s => { box0(s); const X = t => 100 + 78 * Math.cos(t), Y = t => 60 - 46 * Math.sin(2 * t), path = (a, b) => { let d = ""; for (let i = 0; i <= 120; i++) { const t = a + (b - a) * i / 120; d += (i ? "L" : "M") + X(t).toFixed(1) + " " + Y(t).toFixed(1); } return d; }; sv("path", { d: path(0, 6.2832), ...SOFT }, s); const c = sv("path", INK, s), l = sv("path", HOT, s), d = ptAt(s); return p => { const t = .3 + p * 5.6, vx = -78 * Math.sin(t) * .42, vy = -92 * Math.cos(2 * t) * .42, x = X(t), y = Y(t), a = Math.atan2(vy, vx), ex = x + vx, ey = y + vy; c.setAttribute("d", path(.3, t)); at(d, { cx: x, cy: y }); l.setAttribute("d", `M${x} ${y}L${ex} ${ey}M${ex - 8 * Math.cos(a - .5)} ${ey - 8 * Math.sin(a - .5)}L${ex} ${ey}L${ex - 8 * Math.cos(a + .5)} ${ey - 8 * Math.sin(a + .5)}`); }; },
  s => { box0(s); [18, 36, 54].forEach(r => sv("circle", { cx: 100, cy: 60, r, ...SOFT, opacity: .6 }, s)); const u = sv("path", FILL, s), c = sv("path", { ...INK, "stroke-linejoin": "round" }, s), l = sv("line", { ...HOT, x1: 100, y1: 60 }, s), d = ptAt(s), P = t => { const r = 54 * Math.cos(2 * t); return [100 + r * Math.cos(t), 60 - r * Math.sin(t)]; }; return p => { const T = 6.2832 * Math.max(p, .002); let q = ""; for (let i = 0; i <= 200; i++) { const v = P(T * i / 200); q += (i ? "L" : "M") + v[0].toFixed(1) + " " + v[1].toFixed(1); } c.setAttribute("d", q); u.setAttribute("d", q + "L100 60Z"); const e = P(T); at(l, { x2: e[0], y2: e[1] }); at(d, { cx: e[0], cy: e[1] }); }; } ]
};

/* one opening line and one question per lesson: ask(line, question, answers, index of the right one, why) */
const ask = (h, q, o, a, e) => ({ h, q, o, a, e });
const ASKS = {
 limits: [
  ask(N("A limit is about where you are heading, not where you land.", "Хязгаар бол хаана очсон биш, хаашаа тэмүүлж буйг хэлдэг."),
   N("A graph has a hole at x = 2, but both sides head toward height 3. What is the limit?", "График x = 2 дээр нүхтэй ч хоёр талаасаа 3 гэсэн өндөр рүү тэмүүлнэ. Хязгаар нь хэд вэ?"), ["0", "3", N("Does not exist", "Оршихгүй")], 1,
   N("The hole does not matter. Both sides agree on 3.", "Нүх нөлөөлөхгүй. Хоёр тал хоёулаа 3 руу тэмүүлж байна.")),
  ask(N("0/0 is not an answer. It’s a hint to rewrite.", "0/0 бол хариулт биш. Хувиргаж бич гэсэн дохио."),
   N("What does (x² − 9)/(x − 3) approach as x goes to 3?", "x нь 3 руу тэмүүлэхэд (x² − 9)/(x − 3) юу руу тэмүүлэх вэ?"), ["0", "6", N("Does not exist", "Оршихгүй")], 1,
   N("The factor x − 3 cancels and leaves x + 3, which goes to 6.", "x − 3 үржигдэхүүн хураагдаж x + 3 үлдэх тул 6 руу тэмүүлнэ.")),
  ask(N("Some graphs get closer and closer to a line forever.", "Зарим график нэг шулуунд үргэлж улам ойртсоор байдаг."),
   N("What does 3x/(x + 1) approach as x grows forever?", "x хязгааргүй өсөхөд 3x/(x + 1) юу руу тэмүүлэх вэ?"), ["0", "3", "∞"], 1,
   N("For huge x, the + 1 hardly matters, so the fraction is close to 3x/x = 3.", "x маш том үед + 1 бараг нөлөөгүй тул бутархай 3x/x = 3-тай ойролцоо.")),
  ask(N("Continuous means no jumps, holes or breaks.", "Тасралтгүй гэдэг нь үсрэлт, нүх, завсаргүй гэсэн үг."),
   N("f(x) = x + k for x < 1, and f(x) = 4 for x ≥ 1. Which k joins the two pieces?", "x < 1 үед f(x) = x + k, x ≥ 1 үед f(x) = 4. Ямар k хоёр хэсгийг холбох вэ?"), ["1", "3", "4"], 1,
   N("The pieces must meet at x = 1, so 1 + k = 4.", "Хоёр хэсэг x = 1 дээр уулзах ёстой тул 1 + k = 4.")),
  ask(N("Trapped between two curves, the middle one has no choice.", "Хоёр муруйн дунд хавчуулагдсан функцэд өөр сонголт байхгүй."),
   N("f(x) always stays between −x² and x². What is its limit as x goes to 0?", "f(x) үргэлж −x² ба x²-ийн хооронд байна. x нь 0 руу тэмүүлэхэд хязгаар нь хэд вэ?"), ["−1", "0", "1"], 1,
   N("Both outside curves go to 0, so f is squeezed to 0.", "Гадна талын хоёр муруй 0 руу тэмүүлэх тул f мөн 0 руу шахагдана.")) ],
 derivatives: [
  ask(N("How can a car have a speed at one single instant?", "Машин яг нэг агшинд хэрхэн хурдтай байж чадах вэ?"),
   N("On y = x², two points slide together at x = 1. What slope does the line settle on?", "y = x² дээр хоёр цэг x = 1-д нийлнэ. Шулууны налалт хэд болж тогтох вэ?"), ["1", "2", "4"], 1,
   N("The slope is 2 + h, and h shrinks to 0.", "Налалт нь 2 + h бөгөөд h нь 0 руу багасна.")),
  ask(N("One short rule handles every power of x.", "x-ийн бүх зэрэгт нэг л богино дүрэм хангалттай."),
   N("What is the slope of y = x² at x = 3?", "y = x²-ийн x = 3 дээрх налалт хэд вэ?"), ["3", "6", "9"], 1,
   N("The derivative of x² is 2x, and 2 · 3 = 6.", "x²-ийн уламжлал 2x, харин 2 · 3 = 6.")),
  ask(N("Why can’t you just multiply the two derivatives?", "Яагаад хоёр уламжлалыг зүгээр үржүүлж болохгүй вэ?"),
   N("Both sides of a rectangle grow a little. How many thin strips of area get added?", "Тэгш өнцөгтийн хоёр тал бага зэрэг уртсав. Хэдэн нарийн зурвас талбай нэмэгдэх вэ?"), ["1", "2", "4"], 1,
   N("One strip is u · dv and the other is v · du. The tiny corner between them shrinks to nothing.", "Нэг зурвас нь u · dv, нөгөө нь v · du. Хоорондох жижигхэн булан нь үгүй болтлоо багасна.")),
  ask(N("When one gear drives another, their speeds multiply.", "Нэг араат дугуй нөгөөгөө эргүүлэхэд хурд нь үржигддэг."),
   N("The big gear turns 2 times a second. The small gear turns 3 times for each big turn. How fast is the small gear?", "Том араа секундэд 2 эргэнэ. Том араа нэг эргэхэд жижиг нь 3 эргэнэ. Жижиг араа секундэд хэд эргэх вэ?"), ["3", "5", "6"], 2,
   N("3 turns per turn times 2 turns per second is 6. The chain rule multiplies rates in the same way.", "3-ыг 2-оор үржүүлэхэд 6. Гинжин дүрэм хурдуудыг яг ингэж үржүүлдэг.")),
  ask(N("You can find a slope without ever solving for y.", "y-г ялгаж бичихгүйгээр налалтыг олж болно."),
   N("What is the slope of the circle x² + y² = 25 at its very top?", "x² + y² = 25 тойргийн хамгийн дээд цэг дээрх налалт хэд вэ?"), ["0", "1", "5"], 0,
   N("dy/dx = −x/y, and x = 0 at the top.", "dy/dx = −x/y, дээд цэг дээр x = 0.")),
  ask(N("Flip a graph over y = x and every slope flips too.", "Графикийг y = x шулуунаар толин тусгахад налалт бүр урвуу болно."),
   N("f has slope 2 at a point. What is the slope of its inverse at the mirrored point?", "f нэг цэг дээр 2 налалттай. Урвуу функц нь тусгагдсан цэг дээрээ ямар налалттай вэ?"), ["−2", "½", "2"], 1,
   N("Rise and run swap places, so 2 becomes 1/2.", "Өсөлт ба гүйлт байраа солих тул 2 нь 1/2 болно.")),
  ask(N("0/0 looks broken. Zoom in and it has an answer.", "0/0 утгагүй мэт. Гэхдээ томруулж харвал хариулт бий."),
   N("What does sin(3x)/x approach as x goes to 0?", "x нь 0 руу тэмүүлэхэд sin(3x)/x юу руу тэмүүлэх вэ?"), ["0", "1", "3"], 2,
   N("Up close, sin(3x) looks like the line 3x. Comparing slopes gives 3/1.", "Ойроос харахад sin(3x) нь 3x шулуунтай адилхан. Налалтуудыг харьцуулбал 3/1.")) ],
 applications: [
  ask(N("A speedometer shows a derivative.", "Хурд хэмжигч уламжлалыг харуулдаг."),
   N("A car’s position is s = t² metres. How fast is it going at t = 3 seconds?", "Машины байрлал s = t² метр. t = 3 секунд дээр ямар хурдтай явж байна вэ?"), [N("3 m/s", "3 м/с"), N("6 m/s", "6 м/с"), N("9 m/s", "9 м/с")], 1,
   N("Speed here is s′ = 2t, and 2 · 3 = 6.", "Хурд нь s′ = 2t, харин 2 · 3 = 6.")),
  ask(N("When one thing moves, the other has to follow.", "Нэг нь хөдлөхөд нөгөө нь дагах л болно."),
   N("The bottom of a ladder slides away from the wall. What does the top do?", "Шатны доод үзүүр хананаас холдож байна. Дээд үзүүр нь яах вэ?"), [N("Slides up", "Дээшилнэ"), N("Stays still", "Хөдлөхгүй"), N("Slides down", "Доошилно")], 2,
   N("x² + y² equals the ladder’s length squared, which never changes. When x grows, y must shrink.", "x² + y² нь шатны уртын квадраттай тэнцүү бөгөөд өөрчлөгдөхгүй. x өсвөл y багасах ёстой.")),
  ask(N("Zoom in far enough and a smooth curve looks straight.", "Хангалттай томруулбал гөлгөр муруй шулуун мэт харагдана."),
   N("The tangent to y = √x at x = 4 has slope 1/4. What does it give for √4.1?", "y = √x-ийн x = 4 дээрх шүргэгчийн налалт 1/4. Түүгээр √4.1-ийг ойролцоолбол хэд вэ?"), ["2.025", "2.1", "2.25"], 0,
   N("Start at 2 and add 0.1 · 1/4. The true value is about 2.0248.", "2 дээр 0.1 · 1/4-ийг нэмнэ. Жинхэнэ утга нь ойролцоогоор 2.0248.")),
  ask(N("Your average speed always shows up on the speedometer.", "Дундаж хурд чинь хурд хэмжигч дээр заавал нэг удаа гардаг."),
   N("You drive 100 km in 2 hours. Which speed must you have hit at some moment?", "Чи 2 цагт 100 км явсан. Аль хурдыг ямар нэг агшинд заавал хүрсэн байх вэ?"), [N("50 km/h", "50 км/ц"), N("100 km/h", "100 км/ц"), N("200 km/h", "200 км/ц")], 0,
   N("The average was 50 km/h, and the Mean Value Theorem says you hit it at least once.", "Дундаж нь 50 км/ц байсан. Дундаж утгын теоремоор чи яг ийм хурдтай ядаж нэг удаа явсан.")),
  ask(N("A curve can frown and then smile.", "Муруй эхлээд гуниглаж, дараа нь инээмсэглэж чадна."),
   N("f″ changes from negative to positive at a point on the graph. What is that point called?", "Графикийн нэг цэг дээр f″ сөргөөс эерэг болж байна. Энэ цэгийг юу гэдэг вэ?"), [N("A maximum", "Максимум"), N("An inflection point", "Гулзайлтын цэг"), N("A hole", "Нүх")], 1,
   N("The curve switches from concave down to concave up there.", "Тэнд муруй доошоо гүдгэрээс дээшээ гүдгэр болж солигдоно.")),
  ask(N("What is the biggest yard you can fence?", "Хамгийн том хашааг хэрхэн барих вэ?"),
   N("You have 40 m of fence for a rectangular yard. Which width gives the most area?", "Чамд тэгш өнцөгт хашаа барих 40 м материал бий. Ямар өргөнтэй бол талбай хамгийн их вэ?"), [N("5 m", "5 м"), N("10 m", "10 м"), N("15 m", "15 м")], 1,
   N("The area is x(20 − x). Its derivative 20 − 2x is 0 at x = 10.", "Талбай нь x(20 − x). Уламжлал 20 − 2x нь x = 10 дээр 0 болно.")),
  ask(N("A slope field shows the way. You follow it.", "Налалтын талбар замыг заана. Чи дагаад явна."),
   N("If y′ = y and y is positive, what happens as y gets bigger?", "y′ = y бөгөөд y эерэг бол y ихсэхэд юу болох вэ?"), [N("It grows faster", "Улам хурдан өснө"), N("It grows slower", "Удаан өснө"), N("It stops growing", "Өсөхөө болино")], 0,
   N("The slope equals y itself, so a bigger y means a steeper graph.", "Налалт нь y-тэй өөртэй нь тэнцүү тул y их байх тусам график эгц болно.")),
  ask(N("Spin an outline and you get a solid.", "Хүрээг эргүүлэхэд биет үүснэ."),
   N("Spin y = x, from x = 0 to x = 3, around the x-axis. What shape do you get?", "y = x-ийг x = 0-ээс 3 хүртэл x тэнхлэгийг тойруулан эргүүлбэл ямар биет үүсэх вэ?"), [N("A cone", "Конус"), N("A cylinder", "Цилиндр"), N("A sphere", "Бөмбөрцөг")], 0,
   N("The radius grows steadily from 0 to 3, so it is a cone.", "Радиус нь 0-ээс 3 хүртэл жигд өсөх тул конус үүснэ.")) ],
 integrals: [
  ask(N("Measure a curved area one thin bar at a time.", "Муруй талбайг нэг нэг нарийн баганаар хэмжинэ."),
   N("A graph has area 5 above the x-axis and area 2 below it. What is the integral?", "График x тэнхлэгийн дээр 5, доор 2 талбайтай. Интеграл нь хэд вэ?"), ["3", "5", "7"], 0,
   N("Area below the axis counts as negative, so 5 − 2 = 3.", "Тэнхлэгийн доорх талбай сөрөг тул 5 − 2 = 3.")),
  ask(N("The area grows exactly as fast as the curve is tall.", "Муруй хэдий чинээ өндөр байна, талбай төдий чинээ хурдан өснө."),
   N("A(x) is the area under f from 0 to x. What is A′(x)?", "A(x) нь f-ийн доорх 0-ээс x хүртэлх талбай. A′(x) юу вэ?"), ["f(x)", "f′(x)", "A(x) + C"], 0,
   N("Each new sliver of area is f(x) tall, so the area grows at the rate f(x).", "Шинэ нарийн зурвас бүр f(x) өндөртэй тул талбай f(x) хурдаар өснө.")),
  ask(N("Why is there always a + C?", "Яагаад үргэлж + C гэж бичдэг вэ?"),
   N("Which of these has derivative 2x?", "Алиных нь уламжлал 2x вэ?"), ["2x²", "x² + 7", "x + 2"], 1,
   N("Moving a graph up by 7 does not change any slope.", "Графикийг 7-оор дээш зөөхөд ямар ч налалт өөрчлөгдөхгүй.")),
  ask(N("Spot the inside function and half the work is done.", "Дотоод функцийг олбол ажлын тал нь дууслаа."),
   N("In ∫ 2x cos(x²) dx, what should u be?", "∫ 2x cos(x²) dx-д u юу байх ёстой вэ?"), ["x²", "2x", "cos x"], 0,
   N("x² is inside, and its derivative 2x is already there.", "x² нь дотор нь байна, уламжлал 2x нь аль хэдийн тэнд бий.")),
  ask(N("Can’t find one piece? Take the whole and subtract the other.", "Нэг хэсгийг нь олж чадахгүй байна уу? Бүтнээс нөгөөг нь хас."),
   N("The whole rectangle is uv. You take away ∫ v du. What is left?", "Бүтэн тэгш өнцөгт нь uv. Үүнээс ∫ v du-г хасав. Юу үлдэх вэ?"), ["∫ u dv", "u + v", "uv²"], 0,
   N("That picture is the formula: ∫ u dv = uv − ∫ v du.", "Энэ зураг бол томьёо өөрөө: ∫ u dv = uv − ∫ v du.")),
  ask(N("A region can go on forever and still have a finite area.", "Төгсгөлгүй үргэлжлэх муж төгсгөлөг талбайтай байж болно."),
   N("What is the area under 1/x² from x = 1 to infinity?", "1/x²-ийн доорх x = 1-ээс хязгааргүй хүртэлх талбай хэд вэ?"), ["1", "2", "∞"], 0,
   N("Up to x = b the area is 1 − 1/b, and 1/b shrinks to 0.", "x = b хүртэлх талбай нь 1 − 1/b, харин 1/b нь 0 руу багасна.")) ],
 series: [
  ask(N("Add forever and still never pass 1.", "Хязгааргүй нэмсээр ч 1-ээс хэзээ ч хэтрэхгүй."),
   N("What does 1/2 + 1/4 + 1/8 + … add up to?", "1/2 + 1/4 + 1/8 + … нийлбэр хэд вэ?"), ["1", "2", "∞"], 0,
   N("Each piece fills half of what is left of the square.", "Хэсэг бүр квадратын үлдсэн хэсгийн талыг дүүргэнэ.")),
  ask(N("Getting smaller is not enough. The terms must shrink fast.", "Багасах нь хангалтгүй. Гишүүд нь хурдан багасах ёстой."),
   N("Does 1 + 1/2 + 1/3 + 1/4 + … add up to a finite number?", "1 + 1/2 + 1/3 + 1/4 + … нийлбэр төгсгөлөг тоо мөн үү?"), [N("Yes", "Тийм"), N("No", "Үгүй")], 1,
   N("The terms shrink too slowly, so the sum passes any number you choose.", "Гишүүд хэт удаан багасах тул нийлбэр чиний сонгосон ямар ч тооноос давна.")),
  ask(N("A few simple powers can copy a sine wave.", "Хэдхэн энгийн зэрэг синус долгионыг дуурайж чадна."),
   N("Near 0, eˣ is close to 1 + x + x²/2. What does that give for x = 0.1?", "0-ийн ойролцоо eˣ нь 1 + x + x²/2-той ойролцоо. x = 0.1 үед энэ нь хэд вэ?"), ["1.01", "1.1", "1.105"], 2,
   N("1 + 0.1 + 0.005 = 1.105. The true value is about 1.10517.", "1 + 0.1 + 0.005 = 1.105. Жинхэнэ утга нь ойролцоогоор 1.10517.")),
  ask(N("Inside its interval the series works. Outside, it blows up.", "Интервал дотроо цуваа ажиллана. Гадна нь хэт томорно."),
   N("1 + x + x² + x³ + … adds up to 1/(1 − x) for which x?", "Ямар x-д 1 + x + x² + x³ + … нь 1/(1 − x)-тэй тэнцүү вэ?"), [N("Every x", "Бүх x"), "−1 < x < 1", "x > 1"], 1,
   N("The terms only shrink to 0 when x is between −1 and 1.", "x нь −1 ба 1-ийн хооронд байхад л гишүүд 0 руу багасна.")),
  ask(N("Two equations steer one moving point.", "Хоёр тэгшитгэл нэг цэгийг жолооддог."),
   N("At one moment dx/dt = 3 and dy/dt = 4. How fast is the point moving?", "Нэг агшинд dx/dt = 3, dy/dt = 4. Цэг ямар хурдтай хөдөлж байна вэ?"), ["5", "7", "12"], 0,
   N("Speed is √(3² + 4²) = 5.", "Хурд нь √(3² + 4²) = 5.")),
  ask(N("Turn and stretch at the same time, and you draw a flower.", "Эргэнгээ сунгавал цэцэг зурагдана."),
   N("How many petals does r = cos 2θ have?", "r = cos 2θ хэдэн дэлбээтэй вэ?"), ["2", "4", "8"], 1,
   N("An even number next to θ gives twice as many petals, so 2 gives 4.", "θ-ийн өмнөх тоо тэгш бол дэлбээ хоёр дахин олон болно. 2 нь 4 дэлбээ өгнө.")) ]
};

/* ================= BIGGER ANIMATIONS ================= */
const FIGS = {}; let figClean = [];
/* file a bigger animation under its lesson. Each build(f) may return a clean-up function */
function figureIn(topic, i, build){ (FIGS[topic + i] = FIGS[topic + i] || []).push(build); }
const clearFigs = () => { figClean.forEach(f => f()); figClean = []; };
function addFigs(host, i, only){ const list = FIGS[TP + i] || []; (only === undefined ? list : list.slice(only, only + 1)).forEach(b => { const f = document.createElement("div"); f.className = "fig"; host.append(f); const c = b(f); if (c) figClean.push(c); }); if (list.length) ScrollTrigger.refresh(); }
const FR2 = (a, b) => `<span class="fr2"><span>${a}</span><span>${b}</span></span>`;
const num = (v, d = 2) => (Math.abs(v - Math.round(v)) < .005 ? String(Math.round(v)) : v.toFixed(d)).replace("-", "−");
/* f(x) = x² with a point at x = 1 and a second point h away */
function secantStage(svg){
  const g = plot(svg, 560, 440, -.9, 3.6, -1.2, 10.4), f = x => x * x, C = { n: "#16233A", h: "#B23A32", s: "#8C8069" };
  for (let x = 0; x <= 3; x++) sv("line", { x1: g.X(x), x2: g.X(x), y1: 0, y2: 440, stroke: "#E8DFCB" }, svg);
  for (let y = 2; y <= 10; y += 2) sv("line", { x1: 0, x2: 560, y1: g.Y(y), y2: g.Y(y), stroke: "#E8DFCB" }, svg);
  sv("line", { x1: 0, x2: 560, y1: g.Y(0), y2: g.Y(0), stroke: C.s, "stroke-width": 1.5 }, svg); sv("line", { x1: g.X(0), x2: g.X(0), y1: 0, y2: 440, stroke: C.s, "stroke-width": 1.5 }, svg);
  [1, 2, 3].forEach(x => sv("text", { x: g.X(x), y: g.Y(0) + 24, "text-anchor": "middle", "font-size": 19, fill: "#5E574A", text: x }, svg));
  sv("path", { d: g.path(f), fill: "none", stroke: C.n, "stroke-width": 4 }, svg); sv("text", { x: g.X(2.35), y: g.Y(8.6), "font-size": 24, "font-style": "italic", fill: C.n, "text-anchor": "end", text: "y = x²" }, svg);
  const run = sv("line", { stroke: "#B07D1E", "stroke-width": 3 }, svg), rise = sv("line", { stroke: "#B07D1E", "stroke-width": 3 }, svg);
  const hT = sv("text", { "font-size": 22, "text-anchor": "middle", fill: "#7E560C" }, svg), rT = sv("text", { "font-size": 22, fill: "#7E560C" }, svg);
  const line = sv("line", { "stroke-width": 4, "stroke-linecap": "round" }, svg);
  const B = sv("circle", { r: 9, fill: C.h, stroke: "#FBF6EA", "stroke-width": 2.5 }, svg), A = sv("circle", { r: 9, fill: C.n, stroke: "#FBF6EA", "stroke-width": 2.5 }, svg);
  A.setAttribute("cx", g.X(1)); A.setAttribute("cy", g.Y(1));
  return s => { // s: h, line (0 to 1), tri (0 to 1)
    const x = 1 + s.h, m = 2 + s.h, zero = s.h < .004, by = g.Y(f(x));
    B.setAttribute("cx", g.X(x)); B.setAttribute("cy", by); B.style.opacity = zero ? 0 : 1;
    line.setAttribute("stroke", zero ? C.h : C.n); line.style.opacity = s.line; const xa = 1 - 1.55, xb = Math.max(x, 1) + .75;
    line.setAttribute("x1", g.X(xa)); line.setAttribute("y1", g.Y(1 + m * (xa - 1))); line.setAttribute("x2", g.X(xb)); line.setAttribute("y2", g.Y(1 + m * (xb - 1)));
    [["x1", 1], ["x2", x]].forEach(([k, v]) => run.setAttribute(k, g.X(v))); run.setAttribute("y1", g.Y(1)); run.setAttribute("y2", g.Y(1));
    rise.setAttribute("x1", g.X(x)); rise.setAttribute("x2", g.X(x)); rise.setAttribute("y1", g.Y(1)); rise.setAttribute("y2", by);
    [run, rise].forEach(e => e.style.opacity = s.tri); const lab = clamp01((s.h - .4) * 5) * s.tri; hT.style.opacity = lab; rT.style.opacity = clamp01((s.h - .5) * 5) * s.tri;
    hT.setAttribute("x", g.X(1 + s.h / 2)); hT.setAttribute("y", g.Y(1) + 25); hT.textContent = "h = " + num(s.h); rT.setAttribute("x", g.X(x) + 11); rT.setAttribute("y", g.Y((1 + f(x)) / 2) + 6); rT.textContent = num(f(x) - 1);
  };
}
figureIn("derivatives", 0, f => {
  f.innerHTML = `<div class="scr"><div class="stage"><svg class="gr" role="img" aria-label="The line through two points on y = x squared turns into the tangent line as the second point slides in"></svg><div class="val"><span>h = <b class="vh"></b></span><span>${tr("slope", "налалт")} = <b class="vs hot"></b></span></div></div><div class="sts">
   <div class="st"><h5>${tr("Two points on a curve", "Муруй дээрх хоёр цэг")}</h5><p class="cap">${tr("Fix one point at x = 1. Put a second point a distance h to the right.", "Нэг цэгийг x = 1 дээр тогтоо. Хоёр дахь цэгийг баруун тийш h зайд тавь.")}</p></div>
   <div class="st"><h5>${tr("A line through both", "Хоёуланг нь дайрах шулуун")}</h5><p class="cap">${tr("Its slope is rise over run.", "Налалт нь өсөлтийг гүйлтэд хуваасантай тэнцүү.")}</p><p class="big">${FR2("f(1 + h) − f(1)", "h")}</p></div>
   <div class="st"><h5>${tr("Now shrink h", "Одоо h-г багасга")}</h5><p class="cap">${tr("Keep scrolling. The second point slides in and the slope settles down.", "Цааш гүйлгэ. Хоёр дахь цэг ойртож, налалт тогтоно.")}</p></div>
   <div class="st"><h5>${tr("At h = 0 you get the derivative", "h = 0 үед уламжлал гарна")}</h5><p class="cap">${tr("The line only touches the curve. Its slope is the derivative at x = 1.", "Шулуун муруйг зөвхөн шүргэнэ. Налалт нь x = 1 дээрх уламжлал.")}</p><p class="big hot">f′(1) = 2</p></div></div></div>`;
  const set = secantStage(f.querySelector("svg")), s = { h: 2, line: 0, tri: 0 }, vh = f.querySelector(".vh"), vs = f.querySelector(".vs"), st = [...f.querySelectorAll(".st")];
  const show = () => { set(s); vh.textContent = num(s.h); vs.textContent = s.line > .5 ? num(2 + s.h) : "?"; }; show();
  const tl = gsap.timeline({ onUpdate: show, defaults: { ease: "none" }, scrollTrigger: { trigger: f.querySelector(".sts"), start: () => innerWidth > 760 ? "top 25%" : "top 62%", end: "bottom 88%", scrub: CALM ? true : .4 } });
  tl.to(s, { line: 1, tri: 1, duration: .6 }, .75).to(s, { h: .5, duration: 1 }, 1.7).to(s, { h: 0, duration: .5 }, 2.7).to(s, { tri: 0, duration: .2 }, 3.1).to({}, { duration: .5 });
  const marks = st.map(e => ScrollTrigger.create({ trigger: e, start: "top 58%", end: "bottom 58%", toggleClass: "on" }));
  return () => { tl.scrollTrigger.kill(); tl.kill(); marks.forEach(x => x.kill()); };
});
figureIn("derivatives", 0, f => {
  f.innerHTML = `<div class="ply"><svg class="gr" role="img" aria-label="Graph of y = x squared with two points and the line through them"></svg><div class="say" aria-live="polite"></div></div>
   <div class="fbar"><button type="button" class="bk">${tr("Back", "Буцах")}</button><button type="button" class="pri nx">${tr("Next", "Дараах")}</button><button type="button" class="pl">${tr("Play all", "Бүгдийг тоглуулах")}</button><span class="pos"></span></div>`;
  const F = (a, b, c) => `<p class="big">${FR2(a, b)} = <span class="hot">${c}</span></p>`;
  const STEPS = [
    { h: 2, line: 0, tri: 0, t: tr("Pick two points", "Хоёр цэг сонго"), c: tr("One sits at x = 1. The other is h = 2 to the right, at x = 3.", "Нэг нь x = 1 дээр. Нөгөө нь баруун тийш h = 2 зайд, x = 3 дээр."), m: `<p class="big">f(1) = 1, &nbsp;f(3) = 9</p>` },
    { h: 2, line: 1, tri: 1, t: tr("Find the slope between them", "Хоорондох налалтыг ол"), c: tr("The curve rises 8 while x runs 2.", "x 2-оор нэмэгдэхэд муруй 8-аар өснө."), m: F("9 − 1", "2", "4") },
    { h: 1, line: 1, tri: 1, t: tr("Move closer: h = 1", "Ойртуул: h = 1"), c: tr("A shorter run gives a better match to the curve at x = 1.", "Зай богиносох тусам x = 1 дээрх муруйд илүү таарна."), m: F("4 − 1", "1", "3") },
    { h: .25, line: 1, tri: 1, t: tr("Closer again: h = 0.25", "Дахин ойртуул: h = 0.25"), c: tr("For any h, the slope simplifies to 2 + h.", "Ямар ч h-д налалт 2 + h болж хялбарчлагдана."), m: F("(1 + h)² − 1", "h", "2 + h") },
    { h: 0, line: 1, tri: 0, t: tr("Let h reach 0", "h-г 0 болго"), c: tr("Two points become one, and the line becomes the tangent.", "Хоёр цэг нэг болж, шулуун шүргэгч болно."), m: `<p class="big">f′(1) = lim (2 + h) = <span class="hot">2</span></p>` },
    { h: 1.5, line: 1, tri: 1, own: 1, t: tr("Your turn", "Одоо чиний ээлж"), c: tr("Slide h and watch the slope follow it.", "h-г гулсуулж, налалт хэрхэн дагахыг хар."), m: `<p class="big">${tr("slope", "налалт")} = 2 + h = <span class="hot ov"></span></p><label>h <input type="range" id="hOwn" min="0" max="2" step="0.01" value="1.5"></label>` }
  ];
  const set = secantStage(f.querySelector("svg")), s = { h: 2, line: 0, tri: 0 }, say = f.querySelector(".say"), [bk, nx, pl] = [".bk", ".nx", ".pl"].map(q => f.querySelector(q)); let i = 0, timer = null;
  const words = k => { const o = STEPS[k]; say.innerHTML = `<h5>${o.t}</h5><p class="cap">${o.c}</p>${o.m}`; const r = say.querySelector("input"); if (r) { const ov = say.querySelector(".ov"), go = () => { gsap.killTweensOf(s); s.h = +r.value; s.line = 1; s.tri = s.h < .004 ? 0 : 1; set(s); ov.textContent = num(2 + s.h); }; ov.textContent = "3.50"; r.oninput = go; } if (!CALM) gsap.from(say.children, { y: 10, opacity: 0, duration: .4, stagger: .08, ease: "power2.out" }); };
  const go = k => { i = k; words(k); const o = STEPS[k]; gsap.to(s, { h: o.h, line: o.line, tri: o.tri, duration: CALM ? 0 : 1.1, ease: "power2.inOut", overwrite: true, onUpdate: () => set(s) }); bk.disabled = !k; nx.textContent = k === STEPS.length - 1 ? tr("Start again", "Эхнээс нь") : tr("Next", "Дараах"); f.querySelector(".pos").textContent = tr(`Step ${k + 1} of ${STEPS.length}`, `${STEPS.length} алхмын ${k + 1}`); };
  const stop = () => { clearInterval(timer); timer = null; pl.textContent = tr("Play all", "Бүгдийг тоглуулах"); };
  bk.onclick = () => { stop(); if (i) go(i - 1); }; nx.onclick = () => { stop(); go((i + 1) % STEPS.length); };
  pl.onclick = () => { if (timer) return stop(); go(0); pl.textContent = tr("Pause", "Зогсоох"); timer = setInterval(() => { go(i + 1); if (i === STEPS.length - 1) stop(); }, 3600); };
  set(s); go(0); return stop;
});
figureIn("applications", 7, f => {
  f.innerHTML = `<div class="ger"><canvas tabindex="0" role="img" aria-label="A ger drawn as a solid of revolution. Drag or use the arrow keys to turn it."></canvas><div class="say"></div></div>
   <div class="fbar"><button type="button" data-m="spin" aria-pressed="true">${tr("Spin the outline", "Хүрээг эргүүл")}</button><button type="button" data-m="cut" aria-pressed="false">${tr("Cut into disks", "Диск болгож зүс")}</button><label><span></span><input type="range" id="gerR"></label></div>`;
  const cv = f.querySelector("canvas"), cx = cv.getContext("2d"), say = f.querySelector(".say"), R = f.querySelector("input"), lab = f.querySelector("label span"), T = Math.PI * 2;
  const rad = y => y <= 1.6 ? 3 : Math.max(0, 3 * (2.6 - y)), EX = 17.4 * Math.PI;
  const s = { mode: "spin", sweep: .001, n: 6, yaw: -.5, gap: 0 }; let W, H, K;
  const P = (x, y, z) => { const c = Math.cos(s.yaw), n = Math.sin(s.yaw), X = x * c - z * n, Z = x * n + z * c, t = .36; return [W / 2 + X * K, H * .7 - (y * Math.cos(t) - Z * Math.sin(t)) * K, Z]; };
  // camera tilted down by t: far points (negative Z) sit higher
  const Q = (r, a, y) => P(r * Math.cos(a), y, r * Math.sin(a));
  const poly = (pts, fill, line) => { cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); cx.fillStyle = fill; cx.fill(); cx.strokeStyle = line || fill; cx.lineWidth = line ? 1.2 : .7; cx.stroke(); };
  const tint = (c, k) => `rgb(${c.map(v => Math.round(v * k)).join()})`;
  const FELT = [250, 244, 230], NAVY = [44, 66, 108], GOLD = [214, 172, 92], DOOR = [178, 74, 48], ROOF = [240, 231, 210];
  const light = (a, up) => { const w = a + s.yaw; return .80 + .2 * Math.cos(w - 2.2) * (1 - up) + .1 * up; };
  function draw(){
    if (!cv.isConnected) return;
    const d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    cx.setTransform(d, 0, 0, d, 0, 0); W = w; H = h; K = Math.min(w / 6.7, h / 4.7); cx.clearRect(0, 0, w, h);
    const ring = (r, y, a0 = 0, a1 = T) => { const o = []; for (let i = 0; i <= 60; i++) o.push(Q(r, a0 + (a1 - a0) * i / 60, y)); return o; };
    poly(ring(3.12, -.04), "rgba(22,35,58,.13)");
    if (s.mode === "cut") {
      const N = Math.round(s.n), dy = 2.6 / N;
      for (let k = 0; k < N; k++) { const r = rad((k + .5) * dy), b = k * dy, tp = b + dy * (1 - .22 * s.gap); if (r < .01) continue; side(r, b, r, tp, 0, T, k % 2 ? FELT : [236, 214, 164], 60); poly(ring(r, tp), k % 2 ? "#FFFAEE" : "#F3DFAE", "rgba(22,35,58,.45)"); }
    } else {
      const A = s.sweep, full = A > T - .02, faces = [];
      const push = (a, fn) => faces.push([a, fn]);
      const bands = [[0, .22, NAVY], [.22, 1.38, FELT], [1.38, 1.6, GOLD], [1.6, 2.35, ROOF], [2.35, 2.6, NAVY]], M = Math.max(1, Math.ceil(A / T * 60));
      for (let i = 0; i < M; i++) { const a0 = A * i / M, a1 = A * (i + 1) / M, am = (a0 + a1) / 2, door = Math.abs(am - Math.PI * .5) < .16;
        bands.forEach(([y0, y1, c]) => { const r0 = rad(y0), r1 = y0 >= 1.6 ? rad(y1) : 3, q = [Q(r0, a0, y0), Q(r0, a1, y0), Q(r1, a1, y1), Q(r1, a0, y1)], z = (r0 + r1) / 2 * Math.sin(am + s.yaw), up = y0 >= 1.6 ? .7 : 0, col = door && y1 <= 1.38 ? DOOR : c;
          if (full && z < 0 && !up) return; push(z - (y0 < 1.6 ? 0 : -.001) + y0 * .02, () => poly(q, tint(col, light(am, up)))); }); }
      if (!full) [0, A].forEach((a, j) => { const pts = [Q(0, 0, 0), Q(3, a, 0), Q(3, a, 1.6), Q(0, 0, 2.6)]; push(1.5 * Math.sin(a + s.yaw) + (j ? .02 : 0), () => { poly(pts, "rgba(178,58,50,.34)", "#B23A32"); }); });
      faces.sort((p, q) => p[0] - q[0]).forEach(p => p[1]());
      const t = P(0, 3.05, 0), b = P(0, full ? 2.6 : 0, 0); cx.setLineDash([5, 4]); cx.strokeStyle = "#8C8069"; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(t[0], t[1]); cx.lineTo(b[0], b[1]); cx.stroke(); cx.setLineDash([]);
    }
    function side(r0, y0, r1, y1, a0, a1, c, n){ for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n, m = (p + q) / 2; if (Math.sin(m + s.yaw) < -.05) continue; poly([Q(r0, p, y0), Q(r0, q, y0), Q(r1, q, y1), Q(r1, p, y1)], tint(c, light(m, 0) * .94)); } }
  }
  const words = () => {
    if (s.mode === "spin") { const g = Math.round(s.sweep / T * 360); say.querySelector(".g") ? say.querySelector(".g").textContent = g + "°" : say.innerHTML = `<h5>${tr("A ger is a solid of revolution", "Гэр бол эргэлтийн биет")}</h5><p class="cap">${tr("Take half of its outline, then spin it once around the centre pole.", "Хүрээнийх нь талыг аваад төв баганыг тойруулан нэг эргүүл.")}</p><p class="out">${tr("Turned", "Эргэсэн")} <b class="g">${g}°</b></p>`; }
    else { const N = Math.round(s.n), dy = 2.6 / N; let v = 0; for (let k = 0; k < N; k++) v += Math.PI * rad((k + .5) * dy) ** 2 * dy; if (!say.querySelector(".v")) say.innerHTML = `<h5>${tr("Stack thin disks", "Нимгэн диск давхарла")}</h5><p class="cap">${tr("Each disk has volume πr² · Δy. Add them up, then let them get thinner.", "Диск бүрийн эзлэхүүн πr² · Δy. Бүгдийг нэмээд, улам нимгэлээрэй.")}</p><p class="out"><span class="n"></span> ${tr("disks", "диск")}: <b class="v"></b> m³</p><p class="out">V = π∫ r² dy = 17.4π ≈ 54.7 m³</p>`; say.querySelector(".n").textContent = N; say.querySelector(".v").textContent = v.toFixed(1); }
  };
  const show = () => { draw(); words(); };
  const mode = m => { s.mode = m; gsap.killTweensOf(s); say.innerHTML = ""; f.querySelectorAll("[data-m]").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m));
    const [a, b, c, v, l] = m === "spin" ? [0, 360, 1, 360, tr("Turn", "Эргэлт")] : [2, 40, 1, 6, tr("Disks", "Диск")]; R.min = a; R.max = b; R.step = c; R.value = v; lab.textContent = l;
    if (m === "spin") { if (CALM) s.sweep = T; else gsap.fromTo(s, { sweep: .001, yaw: -.35 }, { sweep: T, yaw: .25, duration: 3.6, ease: "power1.inOut", onUpdate: () => { R.value = s.sweep / T * 360; show(); } }); }
    else { s.n = 6; s.gap = 1; if (!CALM) gsap.fromTo(s, { gap: 0 }, { gap: 1, duration: .8, onUpdate: show }); } show(); };
  f.querySelectorAll("[data-m]").forEach(b => b.onclick = () => mode(b.dataset.m));
  R.oninput = () => { gsap.killTweensOf(s); if (s.mode === "spin") s.sweep = Math.max(.001, R.value / 360 * T); else { s.n = +R.value; s.gap = 1; } show(); };
  let px = null; cv.onpointerdown = e => { px = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (px === null) return; gsap.killTweensOf(s, "yaw"); s.yaw -= (e.clientX - px) * .012; px = e.clientX; draw(); }; cv.onpointerup = cv.onpointercancel = () => px = null;
  cv.onkeydown = e => { const k = { ArrowLeft: .15, ArrowRight: -.15 }[e.key]; if (k) { e.preventDefault(); s.yaw += k; draw(); } };
  const ro = new ResizeObserver(draw); ro.observe(cv); mode("spin"); return () => { ro.disconnect(); gsap.killTweensOf(s); };
});
figureIn("derivatives", 3, f => {
  f.innerHTML = `<div class="hw"><svg viewBox="0 0 640 372" role="img" aria-label="Chain rule worked by hand: the derivative of sin of x cubed is cos of x cubed times 3 x squared"></svg></div><div class="fbar"><p class="note" aria-live="polite"></p><button type="button" class="ag">${tr("Write it again", "Дахин бичих")}</button><button type="button" class="pri nx">${tr("Next line", "Дараагийн мөр")}</button></div>`;
  const svg = f.querySelector("svg"), note = f.querySelector(".note"), nx = f.querySelector(".nx"), N = "#16233A", H = "#B23A32"; let tl, dead = false;
  const pow = (b, e) => [b, e];
  function build(){
    if (dead) return; svg.textContent = ""; const defs = sv("defs", {}, svg); let id = 0;
    const word = (x, y, parts, fill, size = 62) => { const g = sv("g", {}, svg), e = sv("text", { x, y, "font-size": size, fill }, g); parts.forEach(p => { if (Array.isArray(p)) { sv("tspan", { text: p[0] }, e); sv("tspan", { dy: -size * .36, "font-size": size * .62, text: p[1] }, e); sv("tspan", { dy: size * .36, "font-size": size, text: "\u200b" }, e); } else sv("tspan", { text: p }, e); }); const b = e.getBBox(); return { g, x, y, w: e.getComputedTextLength(), b }; };
    const write = (o, d) => { const c = sv("clipPath", { id: "hw" + ++id }, defs), r = sv("rect", { x: o.b.x - 4, y: o.b.y - 12, width: o.b.width + 14, height: o.b.height + 24 }, c); o.g.setAttribute("clip-path", `url(#hw${id})`); return gsap.from(r, { attr: { width: 0 }, duration: d, ease: "none" }); };
    const draw = (d, col, dur = .5, wd = 3.5) => { const p = sv("path", { d, fill: "none", stroke: col, "stroke-width": wd, "stroke-linecap": "round" }, svg); return gsap.from(p, { drawSVG: 0, duration: dur, ease: "power1.inOut" }); };
    const fade = (o, d = .35) => gsap.from(o.g, { opacity: 0, duration: d });
    const y1 = 84, y2 = 246;
    const a = word(40, y1, ["y = "], N), b = word(40 + a.w + 12, y1, ["sin("], N), c = word(b.x + b.w + 6, y1, [pow("x", "3")], H), d = word(c.x + c.w + 6, y1, [")"], N);
    const a2 = word(40, y2, ["y′ = "], N), b2 = word(40 + a2.w + 12, y2, ["cos("], N), c2 = word(b2.x + b2.w + 6, y2, [pow("x", "3")], H), d2 = word(c2.x + c2.w + 6, y2, [") ·"], N), e2 = word(d2.x + d2.w + 18, y2, [pow("3x", "2")], H);
    const mx = c.x + c.w / 2, circ = `M${mx + 26} ${y1 - 52} C ${mx - 30} ${y1 - 66},${mx - 46} ${y1 - 6},${mx - 24} ${y1 + 12} C ${mx + 6} ${y1 + 30},${mx + 48} ${y1 + 6},${mx + 42} ${y1 - 28} C ${mx + 38} ${y1 - 54},${mx + 10} ${y1 - 62},${mx - 6} ${y1 - 56}`;
    const lab = (x, y, s, col) => word(x, y, [s], col, 31);
    const l1 = lab(d.x + 54, y1 - 26, tr("inside: x³", "дотоод: x³"), H), l2 = lab(d.x + 54, y1 + 12, tr("outside: sin", "гаднах: sin"), N), l3 = lab(e2.x - 22, y2 + 62, tr("derivative of the inside", "дотоодын уламжлал"), H), l4 = lab(b2.x - 34, y2 + 62, tr("inside stays the same", "дотоод хэвээрээ"), N);
    const L4w = l4.w; if (l4.x + L4w > l3.x - 14) { l3.g.setAttribute("transform", "translate(0 40)"); }
    const ex = Math.min(e2.x + e2.w / 2, 600), arrow = `M${mx + 34} ${y1 + 22} C ${mx + 90} ${y1 + 70},${ex} ${y1 + 50},${ex} ${y2 - 62}`, tip = `M${ex - 11} ${y2 - 76} L${ex} ${y2 - 60} L${ex + 11} ${y2 - 77}`;
    const say = s => () => { note.textContent = s; };
    tl = gsap.timeline({ paused: true, onComplete: () => { nx.disabled = true; } });
    tl.call(say(tr("Start with a function inside another function.", "Функц дотор функц байгаа жишээнээс эхэлье.")), null, .01).add(write(a, .35)).add(write(b, .45)).add(write(c, .3)).add(write(d, .15)).addPause("+=.05", hold)
      .call(say(tr("Ask first: is there anything inside? Here it is x³.", "Эхлээд асуу: дотор нь юм байна уу? Энд x³ байна."))).add(draw(circ, H, .7)).add(write(l1, .5)).add(write(l2, .5)).addPause("+=.05", hold)
      .call(say(tr("Differentiate the outside. Copy the inside without changing it.", "Гаднахыг дифференциалч. Дотоодыг өөрчлөхгүй хуул."))).add(write(a2, .4)).add(write(b2, .45)).from(c2.g, { x: c.x - c2.x, y: y1 - y2, duration: .9, ease: "power2.inOut" }).from(c2.g, { opacity: 0, duration: .01 }, "<").add(write(l4, .6), "-=.1").addPause("+=.05", hold)
      .call(say(tr("Now multiply by the derivative of the inside. This is the part people forget.", "Одоо дотоодын уламжлалаар үржүүл. Үүнийг хүмүүс мартдаг."))).add(gsap.from(d2.g, { opacity: 0, duration: .3 })).add(draw(arrow, H, .7, 2.5)).add(draw(tip, H, .2, 2.5)).add(write(e2, .5)).add(write(l3, .7)).call(say(tr("So the derivative of sin(x³) is cos(x³) · 3x².", "Тэгэхээр sin(x³)-ийн уламжлал cos(x³) · 3x².")));
    if (CALM) { nx.disabled = true; tl.progress(1); note.textContent = tr("So the derivative of sin(x³) is cos(x³) · 3x².", "Тэгэхээр sin(x³)-ийн уламжлал cos(x³) · 3x²."); }
  }
  let t0; function hold(){ nx.disabled = false; }
  const next = () => { if (!tl) return; nx.disabled = true; tl.play(); };
  nx.onclick = next; f.querySelector(".ag").onclick = () => { if (CALM || !tl) return; tl.pause(0); next(); };
  document.fonts.load('700 60px Caveat', "sin x³").then(() => { build(); if (!CALM) { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); next(); } }, { threshold: .4 }); io.observe(svg); } });
  return () => { dead = true; if (tl) tl.kill(); };
});

/* ================= SWIPE CARDS ================= */
let TP = ""; const LS = i => LESSONS[TP][i], QS = i => ASKS[TP][i], PC = i => PICS[TP][i], NL = () => LESSONS[TP].length;
function runPic(set, sec, delay = 0){ const s = { p: 0 }; if (CALM) return set(1); set(0); return gsap.to(s, { p: 1, duration: sec, delay, ease: "power2.inOut", onUpdate: () => set(s.p) }); }
const optsHtml = i => `<div class="opts">${QS(i).o.map((o, k) => `<button type="button" data-k="${k}">${L(o)}</button>`).join("")}</div>`;
/* wire up the answer buttons: right or wrong, show the answer and call done(ok) */
function wireAsk(root, i, done){ const bs = [...root.querySelectorAll(".opts button")]; bs.forEach(b => b.onclick = () => { const ok = +b.dataset.k === QS(i).a; bs.forEach((x, k) => { x.disabled = true; if (k === QS(i).a) x.className = "yes"; }); if (!ok) b.className = "no"; done(ok); }); }
const exHtml = i => `<div class="ex"><p class="hand">${t("lExample")}</p><div class="m">${L(LS(i).ex.q)}</div><button type="button" data-ans>${tr("Show the answer", "Хариуг харах")}</button><div class="m ans" hidden>→ ${fx(L(LS(i).ex.a))}</div></div>`;
document.addEventListener("click", e => { const b = e.target.closest("[data-ans]"); if (!b) return; const a = b.nextElementSibling; a.hidden = false; b.remove(); if (!CALM) gsap.from(a, { opacity: 0, x: -14, duration: .45, ease: "power2.out" }); });
let deckL = 0, deckC = 0;
function swipeCards(box, fresh){
  if (fresh) deckL = deckC = 0;
  if (want !== null) { deckL = want; deckC = 0; want = null; }
  box.innerHTML = `<div><div class="pk" style="--n:${NL()}">${LESSONS[TP].map((a, i) => `<button type="button" data-i="${i}"><span class="gp"></span><b></b></button>`).join("")}</div><div class="dk" tabindex="0" aria-label="${tr("Lesson cards. Use the arrow keys.", "Хичээлийн картууд. Сумтай товч ашиглана уу.")}"><div class="bars"></div><div class="cd" aria-live="polite"></div><div class="ft"><button type="button" class="bk">${tr("Back", "Буцах")}</button><span></span><button type="button" class="pri nx"></button></div></div></div>`;
  const pk = [...box.querySelectorAll(".pk button")], dk = box.querySelector(".dk"), cd = box.querySelector(".cd"), bk = box.querySelector(".bk"), nx = box.querySelector(".nx"); let tw;
  pk.forEach((b, i) => { b.querySelector("b").textContent = L(LS(i).t); PC(i)(sv("svg", { class: "mini", "aria-hidden": "true" }, b.querySelector(".gp")))(.6); b.onclick = () => { deckL = i; deckC = 0; go(1); }; });
  const CARDS = [
    i => ["hook", `<div class="gp"></div><div class="in"><p class="hand">${t("apUnit", { n: LS(i).u })}${LS(i).bc || TP === "series" ? " · BC" : ""}</p><h3>${L(QS(i).h)}</h3></div>`],
    i => ["", `<div class="in"><p class="hand">${tr("The idea", "Гол санаа")}</p><p style="font-size:1.25rem">${fx(L(LS(i).idea))}</p></div>`],
    i => ["", `<div class="in"><p class="hand">${t("lHow")}</p><ol>${LS(i).steps.map(x => `<li>${fx(L(x))}</li>`).join("")}</ol></div>`],
    i => ["", `<div class="in">${exHtml(i)}<div class="more">${LS(i).g ? `<button type="button" data-graph="${LS(i).g}">${t("lGraph")}</button>` : ""}<a href="https://openstax.org/details/books/calculus-volume-${LS(i).r.split("·")[0]}" target="_blank" rel="noopener">${t("lRead", { v: LS(i).r.split("·")[0], s: LS(i).r.split("·")[1] })}</a></div></div>`],
    i => ["trap", `<div class="in"><p class="hand">${t("lWatch")}</p><h3 style="font-size:1.75rem;line-height:1.3">${fx(L(LS(i).warn))}</h3></div>`],
    i => ["", `<div class="in"><p class="hand">${tr("Quick check", "Түргэн шалгалт")}</p><p style="font-size:1.25rem">${L(QS(i).q)}</p>${optsHtml(i)}<p class="tell" role="status"></p></div>`]
  ];
  const FIG = i => FIGS[TP + i] ? FIGS[TP + i].length - 1 : -1; // the button version when a lesson has two
  const deck = i => FIG(i) < 0 ? CARDS : [...CARDS.slice(0, 2), () => ["figc", ""], ...CARDS.slice(2)];
  const go = dir => {
    const CS = deck(deckL), last = CS.length - 1; clearFigs();
    const [c, h] = CS[deckC](deckL); if (tw) tw.kill(); cd.className = "cd " + c; cd.innerHTML = h;
    box.querySelector(".bars").innerHTML = CS.map((_, k) => `<i class="${k <= deckC ? "on" : ""}"></i>`).join(""); pk.forEach((b, i) => b.setAttribute("aria-current", i === deckL)); const cur = pk[deckL]; cur.parentElement.scrollTo({ left: cur.offsetLeft - 60, behavior: "smooth" });
    if (!deckC) tw = runPic(PC(deckL)(sv("svg", { class: "mini", "aria-hidden": "true" }, cd.querySelector(".gp"))), 3.4, .25); if (c === "figc") addFigs(cd, deckL, FIG(deckL)); if (deckC === last) wireAsk(cd, deckL, ok => cd.querySelector(".tell").innerHTML = `<b>${ok ? tr("Yes.", "Зөв.") : tr("Not quite.", "Арай биш.")}</b> ${L(QS(deckL).e)}`);
    bk.disabled = !deckC && !deckL; nx.textContent = deckC < last ? tr("Next", "Дараах") : deckL < NL() - 1 ? tr("Next lesson", "Дараагийн хичээл") : t("practice10"); box.querySelector(".ft span").textContent = `${deckC + 1} / ${CS.length}`;
    if (dir && !CALM) gsap.fromTo(cd, { x: dir * 46, rotation: dir * 1.2, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: .38, ease: "power3.out" });
  };
  const next = () => { if (deckC < deck(deckL).length - 1) deckC++; else if (deckL < NL() - 1) { deckC = 0; deckL++; } else return TG.practiceTopic(TP); go(1); }, prev = () => { if (deckC) deckC--; else if (deckL) { deckL--; deckC = deck(deckL).length - 1; } else return; go(-1); };
  nx.onclick = next; bk.onclick = prev; dk.onkeydown = e => { if (/INPUT|CANVAS/.test(e.target.tagName)) return; if (e.key === "ArrowRight") next(); if (e.key === "ArrowLeft") prev(); };
  let x0 = null, y0; cd.addEventListener("pointerdown", e => { if (e.target.closest("canvas,input")) return; x0 = e.clientX; y0 = e.clientY; }); cd.addEventListener("pointercancel", () => { x0 = null; }); cd.addEventListener("pointerup", e => { if (x0 === null) return; const d = e.clientX - x0, v = e.clientY - y0; x0 = null; if (Math.abs(d) > 55 && Math.abs(d) > 2 * Math.abs(v)) d < 0 ? next() : prev(); });
  cd.addEventListener("click", e => { const b = e.target.closest("[data-graph]"); if (b) TG.graph(b.dataset.graph); });
  go(0);
}

/* the picture for an Instagram story: the open lesson of a topic, or the derivative picture for the whole site */
window.storyArt = topic => {
  const s = sv("svg", { xmlns: NS, width: 920, height: 552 }), open = topic && topic === TP;
  if (open) PC(deckL)(s)(TP === "applications" && deckL === 2 ? .15 : 1); else MINI[topic || "derivatives"](s, PAPER)(1);
  return { svg: new XMLSerializer().serializeToString(s), head: open ? L(QS(deckL).h) : "" };
};

/* ================= PRACTICE ================= */
/* pictures for the test cards, drawn in the same 200 x 120 box as the topics */
const TESTPIC = {
  calc(s, c){ // a graphing calculator tracing a curve
    s.setAttribute("viewBox", "0 0 200 120"); sv("rect", { x: 62, y: 8, width: 76, height: 128, rx: 8, fill: c.ink }, s); sv("rect", { x: 69, y: 16, width: 62, height: 46, rx: 2, fill: "#E9F0E2" }, s);
    let d = ""; for (let i = 0; i <= 62; i++) d += (i ? "L" : "M") + (69 + i) + " " + (39 - 15 * Math.sin(i / 9)).toFixed(1); const l = sv("path", { d, fill: "none", stroke: c.hot, "stroke-width": 2.4 }, s), keys = [];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) keys.push(sv("rect", { x: 70 + k * 16, y: 71 + r * 13, width: 12, height: 8, rx: 2, fill: "#E2C58C" }, s));
    return p => { gsap.set(l, { drawSVG: `0% ${p * 100}%` }); keys.forEach((k, i) => k.setAttribute("fill", p < 1 && Math.floor(p * 9) === i * 7 % 16 ? "#B23A32" : "#E2C58C")); };
  },
  diag(s, c){ // five topics, five levels
    s.setAttribute("viewBox", "0 0 200 120"); sv("line", { x1: 26, x2: 174, y1: 104, y2: 104, stroke: c.ink, "stroke-width": 2.4 }, s);
    const b = [62, 78, 40, 26, 52].map((h, i) => [h, sv("rect", { x: 34 + i * 28, width: 18, fill: i === 3 ? c.hot : c.ink }, s)]);
    return p => b.forEach(([h, e], i) => { const v = Math.max(.5, h * clamp01(p * 1.8 - i * .2)); e.setAttribute("y", 103 - v); e.setAttribute("height", v); });
  },
  mock(s, c){ // a clock running 40 minutes
    s.setAttribute("viewBox", "0 0 200 120"); const w = sv("path", { fill: c.fill }, s); sv("circle", { cx: 100, cy: 60, r: 48, fill: "none", stroke: c.ink, "stroke-width": 3 }, s);
    for (let i = 0; i < 12; i++) sv("line", { x1: 100, x2: 100, y1: 17, y2: i % 3 ? 21 : 25, stroke: c.ink, "stroke-width": 2, transform: `rotate(${i * 30} 100 60)` }, s);
    const h = sv("line", { x1: 100, y1: 60, x2: 100, y2: 25, stroke: c.hot, "stroke-width": 3.4, "stroke-linecap": "round" }, s); sv("circle", { cx: 100, cy: 60, r: 4, fill: c.hot }, s);
    return p => { const a = p * 240, r = a * Math.PI / 180; h.setAttribute("transform", `rotate(${a} 100 60)`); w.setAttribute("d", `M100 60L100 14A46 46 0 ${a > 180 ? 1 : 0} 1 ${100 + 46 * Math.sin(r)} ${60 - 46 * Math.cos(r)}Z`); };
  },
  mistakes(s, c){ // a crossed-out line, then the tick
    s.setAttribute("viewBox", "0 0 200 120"); [28, 60, 92].forEach((y, i) => sv("line", { x1: 48, x2: [150, 132, 144][i], y1: y, y2: y, stroke: c.ink, "stroke-width": 3, "stroke-linecap": "round" }, s));
    const x = sv("path", { d: "M44 68 Q92 48 140 56", fill: "none", stroke: c.hot, "stroke-width": 3.4, "stroke-linecap": "round" }, s), k = sv("path", { d: "M152 60l9 11 20-27", fill: "none", stroke: "#2E7D57", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, s);
    return p => { gsap.set(x, { drawSVG: `0% ${clamp01(p * 2) * 100}%` }); gsap.set(k, { drawSVG: `0% ${clamp01(p * 2 - 1) * 100}%`, opacity: p > .5 ? 1 : 0 }); };
  }
};
/* "All topics" is the five topic pictures side by side */
function allPic(host){
  const s = sv("svg", { viewBox: "0 0 460 200", "aria-hidden": "true" }, host);
  const sets = TOPICS.map((id, i) => { const top = i < 3, g = sv("svg", { x: top ? 12 + i * 150 : 87 + (i - 3) * 150, y: top ? 10 : 106, width: 136, height: 82 }, s); return MINI[id](g, PAPER); });
  return p => sets.forEach(f => f(p));
}
let picTween = null;
window.deckPic = host => {
  const id = host.dataset.pic, fresh = deckPic.last !== id; deckPic.last = id; if (picTween) picTween.kill();
  const set = id === "all" ? allPic(host) : (MINI[id] || TESTPIC[id])(sv("svg", { "aria-hidden": "true" }, host), PAPER), s = { p: 1 };
  if (CALM || !fresh) return set(1);
  set(0); picTween = gsap.fromTo(s, { p: 0 }, { p: 1, duration: 2.4, delay: .25, ease: "power2.inOut", onUpdate: () => set(s.p) });
};
/* the top card leans toward the mouse */
document.addEventListener("pointermove", e => {
  const deck = !CALM && e.pointerType === "mouse" && [...document.querySelectorAll(".pr-deck:not(.flat)")].find(d => d.offsetParent); if (!deck) return;
  const r = deck.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, on = Math.abs(x) < .5 && Math.abs(y) < .5;
  if (!on && !deck.dataset.lean) return; deck.dataset.lean = on ? 1 : "";
  const top = deck.querySelector(".pr-card:last-of-type"); top.style.cssText += `;--lit:${on ? 1 : 0};--mx:${(x + .5) * 100}%;--my:${(y + .5) * 100}%;--turn:${x * 40}deg`;
  gsap.to(top, { rotationY: on ? x * 9 : 0, rotationX: on ? -y * 7 : 0, duration: .6, ease: "power3.out", overwrite: "auto" });
});
/* the old top card goes to the bottom of the deck and the new one comes up */
window.dealCard = (old, root = quiz, away) => {
  const deck = root.querySelector(".pr-deck"), card = deck && deck.querySelector(".pr-card"); if (CALM || !old || !card) return;
  old.setAttribute("aria-hidden", "true"); old.inert = true; old.querySelectorAll("[id]").forEach(e => e.removeAttribute("id"));
  gsap.killTweensOf(old); gsap.set(old, { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", zIndex: 3, rotationX: 0, rotationY: 0 }); deck.insertBefore(old, card); gsap.set(card, { zIndex: 1 });
  gsap.timeline({ onComplete: () => old.remove() })
    .to(old, away ? { xPercent: 70, rotation: 14, opacity: 0, duration: .3, ease: "power2.in" } : { xPercent: 34, rotation: 9, duration: .26, ease: "power2.out" }).set(old, { zIndex: 0 })
    .to(old, { xPercent: away ? 70 : 0, rotation: away ? 14 : 2, opacity: 0, duration: .26, ease: "power2.in" })
    .fromTo(card, { y: 12, scale: .97 }, { y: 0, scale: 1, duration: .34, ease: "power3.out", clearProps: "zIndex,transform" }, .14);
};

/* ================= FORMULA SHEET ================= */
let fpic = null;
window.formulaPic = (box, ls, moved) => {
  const s = sv("svg", { "aria-hidden": "true" }, box.querySelector(".fs-pic")); if (fpic) fpic.kill();
  fpic = runPic(ls.i < 0 ? MINI[ls.tp](s, PAPER) : PICS[ls.tp][ls.i](s), 3, .15);
  if (moved && !CALM) gsap.fromTo(box.querySelector(".fs-in .math"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .7, ease: "power2.inOut", clearProps: "clipPath" });
};
/* turn a flash card over: the front swings away, the back swings in */
window.flipCard = (card, front) => {
  if (CALM) return; const deck = card.parentElement; front.inert = true; gsap.killTweensOf(front); gsap.set(front, { position: "absolute", inset: 0, zIndex: 3, rotationX: 0 }); deck.append(front);
  gsap.timeline({ onComplete: () => front.remove() }).to(front, { rotationY: 90, duration: .2, ease: "power2.in" }).set(front, { opacity: 0 }).fromTo(card, { rotationY: -90 }, { rotationY: 0, duration: .32, ease: "power2.out" });
};
let want = null;
window.openLesson = (tp, i) => { want = i; if (location.hash === "#" + tp) renderTopic(tp); else location.hash = tp; showTopicTab("gLessons"); };

/* ================= HOOK INTO THE PAGE ================= */
const after = (name, fn) => { const old = window[name]; window[name] = function(...a){ const r = old.apply(this, a); fn(...a); return r; }; };
after("renderLessons", id => { const box = $id("tvLessons"), fresh = TP !== id; box.classList.add("lp"); TP = id; clearFigs(); swipeCards(box, fresh); placeMove(); });
/* the scroll version of "the derivative as a limit" sits under the graph in See it in action */
let moveClean = null;
function placeMove(){
  const box = $id("tvMove"); if (moveClean) { moveClean(); moveClean = null; } box.innerHTML = "";
  if (TP !== "derivatives" || $id("gSee").hidden) return;
  const f = document.createElement("div"); f.className = "fig"; box.append(f); moveClean = FIGS.derivatives0[0](f); ScrollTrigger.refresh();
}
after("showTopicTab", placeMove);
/* answering: the next question slides in, a right answer gets a tick, a wrong one shakes and the right one is circled */
let shown = "";
after("renderExam", () => {
  const box = $id("exam"); if (!box.classList.contains("play")) { shown = ""; return; }
  const card = box.querySelector(".ex-card"), a = answers[qi], ok = a === round[qi].a, key = round[qi].id + ":" + (a === null ? "" : "done"), was = shown; shown = key; if (!card) return;
  if (a !== null) { // the note stays; only its animation is one-time
    const right = card.querySelector(".ex-opt.right"); right.insertAdjacentHTML("beforeend", `<span class="ex-say">${t(ok ? "pcYes" : "pcNo")}</span>`);
    const ring = sv("svg", { class: "ex-ring", viewBox: "0 0 64 64", "aria-hidden": "true" }, right), path = sv("path", { d: "M46 13C30 3 9 12 8 32c-1 19 20 28 36 21 17-8 17-33 1-42-6-3-13-4-19-2", fill: "none", stroke: ok ? "#2E7D57" : "#B23A32", "stroke-width": 3, "stroke-linecap": "round" }, ring);
    if (CALM || was !== round[qi].id + ":") return;
    gsap.from(path, { drawSVG: 0, duration: .5, delay: ok ? 0 : .3, ease: "power2.inOut" }); gsap.from(right.querySelector(".ex-say"), { opacity: 0, x: -14, duration: .3, delay: ok ? .3 : .65 }); gsap.from(card.querySelector(".feedback"), { opacity: 0, y: 10, duration: .35, delay: .3 });
    if (!ok) gsap.fromTo(card.querySelector(".ex-opt.wrong"), { x: 0 }, { keyframes: { x: [0, -9, 8, -6, 4, 0] }, duration: .42, ease: "none" });
  } else if (!CALM && was !== key) gsap.from(card, { x: 60, rotation: 1.4, opacity: 0, duration: .4, ease: "power3.out", clearProps: "transform,opacity" });
});
after("exitExam", () => { shown = ""; });
/* a certificate for 7 out of 10 or better, on a sheet of paper that bends. The idea comes from "3D Paper" on threeui.com, drawn here on a plain canvas */
async function certificate(after){
  const n = round.length, box = document.createElement("div"); box.className = "cert";
  box.innerHTML = `<canvas width="860" height="640" role="img"></canvas><div><h3>${t("ctT")}</h3><p>${t("ctD", { s: qScore, n })}</p><button class="btn" type="button">${IG_SVG} ${t("stBtn")}</button></div>`;
  after.after(box); box.querySelector("button").onclick = () => openStory("practice");
  const cv = box.querySelector("canvas"), g = cv.getContext("2d"), T = document.createElement("canvas"), c = T.getContext("2d"), W = T.width = 760, H = T.height = 500, title = exTitle().split(" · ").pop(), day = new Date().toLocaleDateString(lang === "mn" ? "mn-MN" : "en-US", { year: "numeric", month: "long", day: "numeric" });
  cv.setAttribute("aria-label", `${t("ctT")}: ${title}, ${qScore} / ${n}`);
  const NUM = '"STIX Two Text", serif', D = '"Cormorant Garamond", Georgia, serif'; await Promise.race([new Promise(r => setTimeout(r, 2500)), Promise.all([`600 60px ${D}`, `600 60px ${NUM}`, "700 40px Caveat"].map(f => document.fonts.load(f, title + day + "0123456789/").catch(() => {})))]);
  c.fillStyle = "#FBF6EA"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(22,35,58,.06)"; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= W; i += 20) { c.moveTo(i, 0); c.lineTo(i, H); c.moveTo(0, i); c.lineTo(W, i); } c.stroke();
  c.strokeStyle = "#C9A25A"; c.lineWidth = 5; c.strokeRect(20, 20, W - 40, H - 40); c.lineWidth = 1.5; c.strokeRect(30, 30, W - 60, H - 60);
  const say = (txt, y, font, col) => { c.font = font; c.fillStyle = col; c.textAlign = "center"; c.fillText(txt, W / 2, y, W - 110); };
  say("Professor Calc", 88, `600 38px ${D}`, "#16233A"); say(title, 158, "700 52px Caveat, cursive", "#9C2F2F"); say(`${qScore} / ${n}`, 300, `600 118px ${NUM}`, "#16233A"); say(day, 366, `400 24px ${NUM}`, "#5E574A");
  c.beginPath(); c.arc(W / 2, 428, 28, 0, 7); c.fillStyle = "#16233A"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#C9A25A"; c.stroke(); say("∂", 441, `italic 600 40px ${D}`, "#E2C58C");
  const SH = document.createElement("canvas"), sh = SH.getContext("2d"); SH.width = 390; SH.height = 270; sh.shadowColor = "rgba(28,36,51,.5)"; sh.shadowBlur = 18; sh.shadowOffsetX = 500; sh.fillRect(-480, 20, 350, 230);
  const draw = (ph, amp, turn) => {
    g.clearRect(0, 0, 860, 640); const w = 700 * Math.cos(turn), x0 = 430 - w / 2, st = 4, z = u => amp * Math.sin(u * 4.2 + ph), at = u => { const d = 1 + z(u) * .0016 + (u - .5) * Math.sin(turn) * .32; return [x0 + u * w, 320 + z(u) * .34, 460 * d]; };
const [, ym, hm] = at(.5); g.drawImage(SH, x0 - 40, ym - hm / 2 - 14, w + 80, hm + 80); // the shadow is blurred once, not every frame
    for (let i = 0; i < W; i += st) { const u = i / W, [x, y, h] = at(u), x2 = at((i + st) / W)[0], s = Math.cos(u * 4.2 + ph) * amp / 60; g.drawImage(T, i, 0, st, H, x, y - h / 2, x2 - x + .8, h); g.fillStyle = s > 0 ? `rgba(28,36,51,${(s * .2).toFixed(3)})` : `rgba(255,255,255,${(-s * .4).toFixed(3)})`; g.fillRect(x, y - h / 2, x2 - x + .3, h); }
  };
  if (CALM) return draw(.6, 26, .08);
  const s = { amp: 34, turn: .16, ph: 0 }; let seen = true; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(cv);
  const turn = gsap.quickTo(s, "turn", { duration: .7, ease: "power3" }), amp = gsap.quickTo(s, "amp", { duration: .7, ease: "power3" });
  cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5; turn(-x * .9); amp(34 + Math.abs(x) * 60); }); cv.addEventListener("pointerleave", () => { turn(.16); amp(34); });
  const tick = (time, dt) => { if (!cv.isConnected) return gsap.ticker.remove(tick); if (!seen || document.hidden || !cv.offsetParent) return; s.ph += dt * .0009; draw(s.ph, s.amp, s.turn); }; gsap.ticker.add(tick);
}
let ringFor = null;
after("renderResults", () => {
  const sc = quiz.querySelector(".score"); if (!sc) return;
  if (!isExam() && round.length >= 5 && qScore / round.length >= .7) certificate(quiz.querySelector(".res-top"));
  const s = sv("svg", { class: "sc-ring", viewBox: "0 0 200 80", preserveAspectRatio: "none", "aria-hidden": "true" }, sc), p = sv("path", { d: "M150 9C100-2 14 4 6 38c-7 32 78 40 124 36 48-4 74-24 62-44C180 9 120 1 70 8", fill: "none", stroke: "#B23A32", "stroke-width": 2.6, "stroke-linecap": "round", "vector-effect": "non-scaling-stroke" }, s);
  if (CALM || ringFor === round) return; ringFor = round; // once per round, not on every filter tap
  gsap.from(p, { drawSVG: 0, duration: .9, delay: .25, ease: "power2.inOut" }); gsap.from(quiz.querySelectorAll(".topics .bar i"), { width: 0, duration: .7, delay: .4, stagger: .08, ease: "power2.out" });
});
if (currentView === "formulas") renderSheet(); else if (currentView === "practice" && qState === "setup") renderSetup(); else if (currentView === "home") renderHome(); else if (TOPICS.includes(currentView)) renderTopic(currentView);
})();
