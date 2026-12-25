/* The moving cards of the wall (wall-art.js), used on the lesson, formula and practice pages.
   artTile(host, art, live): draws a card's picture inside host and paints host in the card's colour.
   fit: the whole picture stays below the words; without it the picture fills the host, edge to edge.
   live: "on" keeps it moving, "hover" moves it only while its button is hovered or focused. */
(() => {
"use strict";
const CALM = matchMedia("(prefers-reduced-motion:reduce)").matches, { A, C } = ART, dark = c => c === C.black ? "#141826" : c;
const all = new Set(), byCanvas = new WeakMap();
const seen = new IntersectionObserver(es => es.forEach(e => { const o = byCanvas.get(e.target); if (o) { o.seen = e.isIntersecting; wake(); } }));
const sized = new ResizeObserver(es => es.forEach(e => { const o = byCanvas.get(e.target); if (o) paint(o); }));
function paint(o){
  const w = o.cv.clientWidth, h = o.cv.clientHeight; if (!w || !h) return;
  const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * d), H = Math.round(h * d); if (o.cv.width !== W || o.cv.height !== H) { o.cv.width = W; o.cv.height = H; }
  let k = Math.max(W / 512, H / 640), y = H - 640 * k; const g = o.g; // the picture is 512 x 640 and stands on the bottom edge
  if (o.fit) { // or the drawn part of it, below y = 170, fits in the space under the words
    const words = o.cv.nextElementSibling && o.cv.parentElement.clientHeight - h < 2 && o.cv.parentElement.clientWidth - w < 2 ? [...o.cv.parentElement.children].slice(1).reduce((m, e) => Math.max(m, e.offsetTop + e.offsetHeight), 0) * d : 0;
    k = Math.min(W / 512, (H - words) / 470); y = words + (H - words - 470 * k) / 2 - 170 * k;
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = o.bg; g.fillRect(0, 0, W, H); g.setTransform(k, 0, 0, k, (W - 512 * k) / 2, y); g.save(); o.draw(g, o.t); g.restore();
}
let raf = 0, last = 0;
function tick(now){
  raf = 0; const dt = Math.min(.05, (now - last) / 1000); last = now; let busy = false;
  all.forEach(o => { if (!o.cv.isConnected) { all.delete(o); seen.unobserve(o.cv); sized.unobserve(o.cv); return; } if (!o.seen || !(o.live === "on" || o.hot)) return; o.t += dt; paint(o); busy = true; });
  if (busy) raf = requestAnimationFrame(tick);
}
const wake = () => { if (!raf && !CALM) { last = performance.now(); raf = requestAnimationFrame(tick); } };
window.artTile = (host, art, live = "hover", fit = false) => {
  const cv = document.createElement("canvas"), o = { cv, g: cv.getContext("2d"), bg: dark(art[0]), draw: art[2], t: 2.6, live, fit, seen: false, hot: false };
  cv.className = "art"; cv.setAttribute("aria-hidden", "true"); host.prepend(cv); host.style.setProperty("--bg", o.bg); host.style.setProperty("--fg", art[1]);
  byCanvas.set(cv, o); all.add(o); seen.observe(cv); sized.observe(cv);
  const heat = on => () => { o.hot = on; wake(); }; ["pointerenter", "focus"].forEach(e => host.addEventListener(e, heat(true))); ["pointerleave", "blur"].forEach(e => host.addEventListener(e, heat(false)));
  return o;
};
/* pictures only the practice page needs */
const TAU = Math.PI * 2, bar = (c, x1, y1, x2, y2, w, col) => { c.lineCap = "round"; c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
A.tests = {
  all: A.more[2], diag: A.more[0], full: A.more[6],
  calc: [C.red, C.cream, A.more[4][2]],
  mock: [C.pine, C.cream, (c, t) => { // forty minutes going by
    const x = 256, y = 412, R = 190, p = (t * .09) % 1; c.fillStyle = C.cream; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.fillStyle = C.gold; c.beginPath(); c.moveTo(x, y); c.arc(x, y, R - 22, -TAU / 4, -TAU / 4 + TAU * p); c.fill();
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = i % 5 ? 14 : 30; bar(c, x + (R - 10) * Math.cos(a), y + (R - 10) * Math.sin(a), x + (R - 10 - r) * Math.cos(a), y + (R - 10 - r) * Math.sin(a), i % 5 ? 4 : 8, C.night); }
    const a = TAU * p - TAU / 4; bar(c, x, y, x + 140 * Math.cos(a), y + 140 * Math.sin(a), 14, C.red); c.fillStyle = C.night; c.beginPath(); c.arc(x, y, 20, 0, TAU); c.fill(); }],
  mistakes: [C.sky, C.night, (c, t) => { // each line is crossed out, then ticked
    for (let i = 0; i < 4; i++) { const y = 240 + i * 104, q = (t * .5 + i * .22) % 2, s = Math.min(1, q * 3), k = Math.min(1, Math.max(0, q * 3 - 1.4)); bar(c, 60, y, [330, 270, 350, 300][i], y, 26, C.night); bar(c, 40, y + 22, 40 + 330 * s, y + 22 - 44 * s, 12, C.red);
      if (k > 0) { c.strokeStyle = C.blue; c.lineWidth = 22; c.lineJoin = "round"; c.beginPath(); c.moveTo(392, y); c.lineTo(392 + 28 * Math.min(1, k * 2), y + 30 * Math.min(1, k * 2)); if (k > .5) c.lineTo(420 + 56 * (k * 2 - 1), y + 30 - 74 * (k * 2 - 1)); c.stroke(); } } }]
};
/* the picture on each topic in the practice menu */
A.topic = { limits: A.limits[2], derivatives: A.derivatives[0], integrals: A.integrals[0], applications: A.applications[7], series: A.series[4] };
})();
