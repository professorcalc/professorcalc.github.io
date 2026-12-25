/* The home page: every lesson is a moving card (wall-art.js) on one endless surface. Drag to move over it. Each card lies
   flat against the surface under it, so each card is a tangent plane. Picking a topic makes the cards act that topic out:
     limits        each card is a fixed fraction of the way closer to a point they never reach
     derivatives   the cards ride a curve, each turned to the slope where it stands
     integrals     the cards are the bars of a Riemann sum under a moving curve
     applications  the cards turn around a line and make a solid
     series        each card is half as big as the one before and together they fill the frame
   The first page (#front) is the same cards as thin bars under a curve; entering turns the bars into the wall.
   Plain WebGL 2, no library. Without it, the list of links is shown. */
(() => {
"use strict";
const $ = i => document.getElementById(i), root = document.documentElement, home = $("home"), cv = $("wallCv"), front = $("front");
const CALM = matchMedia("(prefers-reduced-motion:reduce)").matches, { C, mix, clamp, ease } = ART, TAU = Math.PI * 2, say = (en, mn) => L(N(en, mn));
const TP = ["limits", "derivatives", "integrals", "applications", "series"];
const MORE = [
  [N("Placement test", "Түвшин тогтоох тест"), "placement"], [N("Question of the day", "Өдрийн асуулт"), "daily"], [N("Practice questions", "Дасгал"), "practice"], [N("Formula sheet", "Томьёоны хуудас"), "formulas"],
  [N("Graphing calculator", "График тооны машин"), "graph"], [N("Free-response practice", "Нээлттэй асуултын дасгал"), "frp"], [N("Past exam questions", "Өмнөх шалгалтын асуултууд"), "frq"], [N("Notebook", "Дэвтэр"), "notes"]];

/* ---------- the cards ---------- */
const cards = [];
TP.forEach(tp => LESSONS[tp].forEach((l, i) => { const a = ART.A[tp][i]; if (a) cards.push({ tp, i, n: LESSONS[tp].length, name: l.t, bg: a[0], fg: a[1], draw: a[2], href: "#" + tp, go: () => window.openLesson ? openLesson(tp, i) : location.hash = tp }); }));
MORE.forEach(([name, h], i) => { const a = ART.A.more[i]; cards.push({ tp: "more", i, n: 8, name, bg: a[0], fg: a[1], draw: a[2], href: "#" + h, go: () => { h === "daily" ? today(true) : location.hash = h; }, stays: h === "daily" }); });
const COLS = 8, ROWS = Math.ceil(cards.length / COLS);
{ // places on the wall: neighbours never share a colour, and rarely a topic
  const left = cards.slice(), put = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < cards.length; k++) {
    const near = [k % COLS && put[k - 1], put[k - COLS], k % COLS === COLS - 1 && put[k - COLS + 1], k >= COLS * (ROWS - 1) && put[k % COLS], k % 2 && put[k - COLS - 1]].filter(Boolean);
    let best = null, score = 1e9; left.forEach(c => { const s = near.reduce((a, b) => a + (b.bg === c.bg ? 10 : 0) + (b.tp === c.tp ? 3 : 0), 0) + rnd(); if (s < score) { score = s; best = c; } });
    left.splice(left.indexOf(best), 1); put.push(best); best.k = k;
  }
}
const byTopic = tp => cards.filter(c => c.tp === tp).sort((a, b) => a.i - b.i);

/* ---------- the words around the wall ---------- */
const TOPIC = { all: N("Everything", "Бүгд") }; sections.forEach(s => { TOPIC[s.id] = s.short; });
const NOTE = {
  all: N("Every card lies flat against the surface under it. That is a tangent plane.", "Карт бүр доорх гадаргуугаа шүргэж байна. Энэ бол шүргэгч хавтгай."),
  limits: N("Each card is 60% as far from the point as the one before. None of them ever gets there.", "Карт бүр цэгээс өмнөхийнхөө 60%-ийн зайд байна. Аль нь ч хэзээ ч хүрэхгүй."),
  derivatives: N("Each card is tilted to the slope of the curve where it stands.", "Карт бүр зогсож буй цэгийнхээ налалтаар хазайна."),
  integrals: N("The cards are the bars of a Riemann sum. Drag them and the area changes.", "Картууд бол Риманы нийлбэрийн баганууд. Чирвэл талбай өөрчлөгдөнө."),
  applications: N("Flat cards turned around a line make a solid. That is how the volume lessons work.", "Хавтгай картыг шулуун тойруулан эргүүлбэл бие үүснэ. Эзлэхүүний хичээл ийм санаатай."),
  series: N("Each card is half the size of the one before. Forever, and they still fit in the frame.", "Карт бүр өмнөхийнхөө тал нь. Төгсгөлгүй олон ч хүрээндээ багтана.") };
let stage = "", mode = "all", listOn = false, focus = null;
const pills = $("wallPills"), note = $("wallNote"), num = $("wallNum"), list = $("wallList");
function words(){
  pills.innerHTML = `<i></i>` + ["all", ...TP].map(m => `<button type="button" data-m="${m}" aria-pressed="${m === mode}">${L(TOPIC[m])}</button>`).join("");
  pills.querySelectorAll("button").forEach(b => { b.onclick = () => pick(b.dataset.m); });
  note.textContent = L(NOTE[mode]);
  $("wallView").textContent = listOn ? say("Wall", "Хана") : say("List", "Жагсаалт"); $("wallToday").textContent = say("Today", "Өнөөдөр");
  $("wallSign").textContent = t("signUpShort"); $("wallLog").textContent = t("frLogin"); if (stage === "first") $("frEnter").textContent = say("Start", "Эхлэх");
  $("wallFind").setAttribute("aria-label", t("findB")); $("todayX").setAttribute("aria-label", say("Close", "Хаах"));
  list.innerHTML = [...TP, "more"].map(tp => `<section data-tp="${tp}"><h2>${tp === "more" ? say("Practice and tools", "Дасгал ба хэрэгсэл") : L(TOPIC[tp])}</h2>${byTopic(tp).map(c => `<a href="${c.href}" data-k="${c.k}">${L(c.name)}</a>`).join("")}</section>`).join("");
  list.querySelectorAll("a").forEach(a => {
    const c = cards.find(x => x.k === +a.dataset.k);
    a.onclick = ev => { if (ev.metaKey || ev.ctrlKey) return; ev.preventDefault(); open(c); };
    a.onpointerenter = () => { focus = c; }; a.onfocus = () => { focus = c; if (!listOn && a.matches(":focus-visible")) setList(true, a.dataset.k); };
  });
  slide(); dirty = true; cards.forEach(c => { c.titled = ""; c.fresh = 0; });
}
const signed = () => { $("wallSign").hidden = $("wallLog").hidden = !!TG.signedIn; };
function slide(){ const b = pills.querySelector(`[data-m="${mode}"]`), i = pills.firstChild; if (!b) return; i.style.width = b.offsetWidth + "px"; i.style.transform = `translateX(${b.offsetLeft}px)`; pills.parentElement.scrollTo({ left: b.offsetLeft - pills.parentElement.clientWidth / 2 + b.offsetWidth / 2, behavior: CALM ? "auto" : "smooth" }); }
function pick(m){
  if (listOn) { const s = m === "all" ? list.firstChild : list.querySelector(`[data-tp="${m}"]`); mark(m); list.scrollTo({ top: s.offsetTop - list.firstChild.offsetTop, behavior: CALM ? "auto" : "smooth" }); return; }
  if (m === mode) return; mark(m); morph(); U.u = 0; U.v = 0;
}
function mark(m){ mode = m; pills.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === m)); note.textContent = L(NOTE[m]); slide(); home.dataset.mode = m; }
function setList(on, k){ if (!on && !gl) return; listOn = on; home.classList.toggle("listing", on); if (!on) focus = null; words(); morph(); const a = k && list.querySelector(`[data-k="${k}"]`); if (a) a.focus(); }
$("wallView").onclick = () => setList(!listOn);

/* ---------- today: the daily question, the to-do list and the rest of the old home page ---------- */
const drawer = $("today"); let back = null;
function today(on){ if (on === !drawer.hidden) return; if (on) { back = document.activeElement; drawer.hidden = false; void drawer.offsetWidth; drawer.classList.add("on"); $("todayX").focus({ preventScroll: true }); } else { drawer.classList.remove("on"); setTimeout(() => { drawer.hidden = true; }, CALM ? 0 : 380); if (back && back.isConnected) back.focus({ preventScroll: true }); } }
$("wallToday").onclick = () => today(true); $("todayX").onclick = () => today(false);
drawer.addEventListener("click", ev => { if (ev.target === drawer) today(false); });
document.addEventListener("keydown", ev => { if (ev.key === "Escape" && !drawer.hidden && !document.querySelector("dialog[open]") && !document.body.classList.contains("gate-open")) today(false); });
$("wallFind").onclick = () => $("findBtn").click();
const form = login => { let n = 0; (function go(){ if (TG.openGate) { TG.openGate("first"); if (login) $("toSignIn").click(); } else if (n++ < 40) setTimeout(go, 150); })(); };
["wallSign", "frUp"].forEach(i => { if ($(i)) $(i).onclick = () => form(false); }); ["wallLog", "frIn"].forEach(i => { if ($(i)) $(i).onclick = () => form(true); });

/* ---------- WebGL ---------- */
const gl = cv.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "high-performance" });
const VS = `#version 300 es
in vec2 q; uniform vec3 P,X,Y; uniform vec4 V; uniform vec2 F; uniform vec2 pan; out vec2 at; out float dist; out vec2 scr;
void main(){ vec3 p=P+X*q.x+Y*q.y; p.z-=dot(pan,pan)*.22*(1.-q.y*q.y*.5)*(.6+.4*q.x*sign(pan.x+.0001)); p.xy-=pan*.10*(q.x*q.x+q.y*q.y);
 float w=(V.x-p.z)/V.x; gl_Position=vec4(p.x/V.y,p.y/V.z,(-p.z*.02)*w,w); at=q; dist=p.z; scr=vec2(p.x/V.y,p.y/V.z)/w; }`;
const FS = `#version 300 es
precision highp float; in vec2 at; in float dist; in vec2 scr; uniform sampler2D tex; uniform vec4 uv; uniform vec2 size; uniform vec2 pan; uniform float a,shade,blur,rim; uniform vec3 fog; out vec4 o;
void main(){ vec2 h=size*.5, d=abs(at)*h-(h-vec2(.022)); float s=length(max(d,0.))+min(max(d.x,d.y),0.)-.022, e=max(fwidth(s),.0008); float m=1.-smoothstep(-e,e*.4,s); if(m<.003) discard;
 vec2 t=vec2(uv.x+(at.x*.5+.5)*uv.y, uv.z+(.5-at.y*.5)*uv.w); float edge=rim*smoothstep(.62,1.12,length(scr*vec2(.92,.98))); float b=blur+edge*3.2; vec2 k=pan*.018; k.y=-k.y;
 vec3 c=vec3(texture(tex,t+k,b).r,texture(tex,t,b).g,texture(tex,t-k,b).b); if(!gl_FrontFacing) c=mix(c,fog,.55);
 c*=shade; c=mix(c,fog,edge*.55); float f=m*a; o=vec4(c*f,f); }`;
const LV = `#version 300 es
in vec3 p; uniform vec4 V; void main(){ float w=(V.x-p.z)/V.x; gl_Position=vec4(p.x/V.y,p.y/V.z,0.,w); }`, LF = `#version 300 es
precision mediump float; uniform vec4 col; out vec4 o; void main(){ o=vec4(col.rgb*col.a,col.a); }`;
let prog, lineProg, uni, lun, vaoQ, vaoL, bufL, big = true;
const BG = [.016, .024, .051], TW = Math.min(innerWidth, innerHeight) < 600 ? 384 : 512, TH = TW * 1.25;
function setup(){
  const make = (v, f, bind) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.bindAttribLocation(p, 0, bind); gl.linkProgram(p); return p; };
  const all = (p, n) => Object.fromEntries(n.split(" ").map(k => [k, gl.getUniformLocation(p, k)]));
  prog = make(VS, FS, "q"); uni = all(prog, "P X Y V pan tex uv size a shade blur rim fog"); lineProg = make(LV, LF, "p"); lun = all(lineProg, "V col");
  const g = [], n = 10; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = i / n * 2 - 1, b = j / n * 2 - 1, s = 2 / n; g.push(a, b, a + s, b, a + s, b + s, a, b, a + s, b + s, a, b + s); } setup.n = g.length / 2;
  vaoQ = gl.createVertexArray(); gl.bindVertexArray(vaoQ); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  vaoL = gl.createVertexArray(); gl.bindVertexArray(vaoL); bufL = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufL); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  const an = gl.getExtension("EXT_texture_filter_anisotropic");
  cards.forEach(c => { c.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.texStorage2D(gl.TEXTURE_2D, 7, gl.RGBA8, TW, TH); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(q => gl.texParameteri(gl.TEXTURE_2D, ...q)); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); c.fresh = 0; });
}

/* ---------- drawing a card on its texture ---------- */
const pad = document.createElement("canvas"); pad.width = TW; pad.height = TH; const pen = pad.getContext("2d");
function lay(c, s){ // break the title into lines, smaller if a word is too long
  let z = 47, lines; const face = () => { pen.font = `600 expanded ${z}px "PC Sans", sans-serif`; };
  for (;; z -= 2) { face(); lines = [""]; s.split(" ").forEach(w => { const q = lines[lines.length - 1], n = q ? q + " " + w : w; if (pen.measureText(n).width > 456 && q) lines.push(w); else lines[lines.length - 1] = n; }); if (z < 26 || (lines.length < 4 && lines.every(l => pen.measureText(l).width <= 456))) break; }
  c.titled = s; c.lines = lines; c.z = z;
}
function paint(c, now){
  const s = L(c.name), k = TW / 512; pen.setTransform(k, 0, 0, k, 0, 0); pen.globalAlpha = 1; pen.fillStyle = c.bg; pen.fillRect(0, 0, 512, 640); pen.save(); c.draw(pen, now); pen.restore(); pen.globalAlpha = 1;
  if (c.titled !== s) lay(c, s);
  pen.font = `600 expanded ${c.z}px "PC Sans", sans-serif`; pen.textAlign = "left"; pen.textBaseline = "alphabetic"; pen.fillStyle = c.fg; c.lines.forEach((l, i) => pen.fillText(l, 28, 28 + c.z * .82 + i * c.z * 1.06));
  gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, pad); gl.generateMipmap(gl.TEXTURE_2D); c.fresh = performance.now();
}

/* ---------- where the cards go ---------- */
const D = 7; let W = 6, H = 4, PX = 240, wide = true, dpr = 1, dirty = true;
function size(){
  const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight; wide = w > h; PX = Math.max(clamp(w / 5.4, 172, 300), w / 6.7, h / 5.7); W = w / PX; H = h / PX;
  dpr = Math.min(devicePixelRatio || 1, big ? 2 : 1.25); const cw = Math.round(w * dpr), ch = Math.round(h * dpr); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } if (gl) gl.viewport(0, 0, cw, ch); slide();
}
const wrap = (x, n) => ((x + n / 2) % n + n) % n - n / 2, GX = 1.07, GY = 1.32;
const mouse = { x: 0, y: 0, on: 0, to: 0 }, U = { x: .2, y: .1, vx: 0, vy: 0, u: 0, v: 0 };
/* the surface */
const surf = (x, y, t) => -.05 * (x * x + .8 * y * y) + .17 * Math.sin(.9 * x + .4 * t) * Math.cos(.8 * y - .3 * t) + mouse.on * .42 * Math.exp(-((x - mouse.x) ** 2 + (y - mouse.y) ** 2) / 1.5);
/* the curve for derivatives and integrals, and the one on the first page */
const ride = (x, t) => .36 * Math.sin(1.0 * x + .25 * t) + .09 * Math.sin(2 * x - .32 * t), rise = (x, t) => H * (.40 + .11 * Math.sin(1.15 * x + .4 * t) + .05 * Math.sin(2.3 * x - .3 * t));
const first = (x, t) => { const s = x / W * 5.6, m = mouse.on * .16 * Math.exp(-(((x - mouse.x) / (W * .13)) ** 2)); return H * (.27 + .115 * Math.sin(s * 1.25 + t * .32) + .06 * Math.sin(s * 2.6 - t * .5) + m); };
const FLOOR = () => wide ? -H * .06 : H * .02; // the ground line of the first page
/* a pose: middle, half width, half height (3 numbers each), the part of the picture shown (left, width, top, height), alpha */
const cover = (w, h) => w / h > .8 ? [0, 1, 0, .8 * h / w] : [0, w / h / .8, 0, 1];
function pose(c, m, t, o){
  const set = (x, y, z, X, Y, uv, a) => { o[0] = x; o[1] = y; o[2] = z; o[3] = X[0]; o[4] = X[1]; o[5] = X[2]; o[6] = Y[0]; o[7] = Y[1]; o[8] = Y[2]; o[9] = uv[0]; o[10] = uv[1]; o[11] = uv[2]; o[12] = uv[3]; o[13] = a; return o; };
  const full = [0, 1, 0, 1], wall = () => {
    const col = c.k % COLS, x = wrap(col * GX + U.x, COLS * GX), y = wrap(-Math.floor(c.k / COLS) * GY - (col % 2) * GY / 2 + U.y, ROWS * GY), e = .01, z = surf(x, y, t), dx = (surf(x + e, y, t) - z) / e, dy = (surf(x, y + e, t) - z) / e, p = .5 / Math.hypot(1, dx), q = .625 / Math.hypot(1, dy);
    return set(x, y, z, [p, 0, p * dx], [0, q, q * dy], full, 1); };
  if (m === "open") { const w = W * 1.05, h = H * 1.05; return set(0, 0, 0, [w / 2, 0, 0], [0, h / 2, 0], cover(w, h), 1); }
  if (m === "list") { const on = c === focus, w = Math.min(W * .3, H * .56), y = 0; return set(W * .27, y, on ? 0 : -1, [w / 2 * (on ? 1 : .8), 0, 0], [0, w * .625 * (on ? 1 : .8), 0], full, on && wide ? 1 : 0); }
  if (m === "first") { const n = cards.length, w = W * 1.02 / n, x = (c.k + .5) * w - W * .51, h = first(x, t), y = FLOOR(); return set(x, y + h / 2, 0, [w * .475, 0, 0], [0, h / 2, 0], [.36, w / .62, .30, h / 1.25 / .62], 1); }
  if (m === "all") return wall();
  if (c.tp !== m) { wall(); o[2] -= 9; o[13] = 0; return o; }
  const n = c.n, k = c.i;
  if (m === "limits") {
    const q = ((k - U.u + .75) % n + n) % n - .75, s = Math.pow(.6, q), A = wide ? [-W * .27, -H * .02] : [-W * .10, -H * .13], P = wide ? [W * .43, H * .16] : [W * .38, H * .27], w = (wide ? Math.min(H * .46, W * .34) : W * .7) * s, b = -.34;
    return set(mix(P[0], A[0], s), mix(P[1], A[1], s), .9 * s - .6, [w / 2 * Math.cos(b), 0, w / 2 * Math.sin(b) * -1], [0, w * .625, 0], full, clamp((q + .75) * 4) * clamp((n - .75 - q) * 3)); }
  if (m === "derivatives") {
    const w = wide ? Math.min(1.42, H * .36) : 1.3, g = w * 1.32, x = wrap(k * g - U.u * g, n * g), e = .01, d = (ride(x + e, t) - ride(x - e, t)) / (2 * e), l = Math.hypot(1, d), T = [1 / l, d / l], h = w * 1.25, y = ride(x, t) + LINE(), up = h / 2 + .07;
    return set(x - T[1] * up, y + T[0] * up, -.06 * x * x, [T[0] * w / 2, T[1] * w / 2, 0], [-T[1] * h / 2, T[0] * h / 2, 0], full, 1); }
  if (m === "integrals") {
    const g = wide ? Math.max(1.3, (W + 1.4) / n) : 1.25, w = g * .975, x = wrap(k * g - U.u * g, n * g), h = rise(x, t); return set(x, BASE() + h / 2, 0, [w / 2, 0, 0], [0, h / 2, 0], [0, 1, 0, h / (w * 1.25)], 1); }
  if (m === "applications") {
    const R = wide ? Math.min(2, H * .47) : 1.36, w = TAU * R / n * .9, h = w * 1.25, a = k / n * TAU - U.u * TAU / n + (CALM ? 0 : t * .1), s = Math.sin(a), q = Math.cos(a), tilt = .26, ct = Math.cos(tilt), st = Math.sin(tilt), y0 = wide ? 0 : .25, r = (x, y, z) => [x, y * ct - z * st, z * ct + y * st], p = r(R * s, 0, R * q), X = r(q * w / 2, 0, -s * w / 2), Y = r(s * h * .07, h / 2, q * h * .07);
    return set(p[0], p[1] + y0, p[2] - R * .55, X, Y, full, 1); }
  // series: card number q takes half of what is left. Two steps later everything is the same at half the size
  const lo = Math.ceil(U.u) - 2, q = lo + ((k - lo) % n + n) % n, e = Math.floor(q / 2), z = Math.pow(2, U.u / 2 - e), f0 = FRAME(), w0 = f0[0], h0 = f0[1], X1 = w0 / 2, Y0 = -h0 / 2 + f0[2], odd = q - 2 * e; let w, h, x, y;
  if (wide) { w = w0 * z / 2; h = h0 * z / (odd ? 2 : 1); x = odd ? X1 - w / 2 : X1 - w * 1.5; y = odd ? Y0 + h * 1.5 : Y0 + h / 2; }
  else { h = h0 * z / 2; w = w0 * z / (odd ? 2 : 1); y = odd ? Y0 + h / 2 : Y0 + h * 1.5; x = odd ? X1 - w * 1.5 : X1 - w / 2; }
  const gap = .012; return set(x, y, 0, [Math.max(.001, w / 2 - gap), 0, 0], [0, Math.max(.001, h / 2 - gap), 0], cover(w, h), clamp((U.u + n - 2 - q) * 2, 0, 1));
}
const LINE = () => wide ? -H * .27 : -H * .16, BASE = () => wide ? -H * .37 : -H * .28, FRAME = () => wide ? [Math.min(H * 1.06, W * .9), Math.min(H * 1.06, W * .9) / 1.6, -.005 * H] : [W * .9, Math.min(H * .58, W * 2), -.045 * H];

/* ---------- changing shape ---------- */
const NP = 14, target = new Float32Array(NP); cards.forEach(c => { c.p = new Float32Array(NP); c.from = new Float32Array(NP); c.t0 = 0; c.lift = 0; });
stage = root.classList.contains("fronted") ? "first" : "all"; let opened = null, LONG = 1.15;
const now = () => performance.now() / 1000, shape = () => stage === "first" ? "first" : listOn ? "list" : mode;
function morph(long = 1.15, delay = c => (c.k % COLS + Math.floor(c.k / COLS)) * .02){ LONG = CALM ? .001 : long; const t = now(); cards.forEach(c => { c.from.set(c.p); c.t0 = t + (CALM ? 0 : delay(c)); }); dirty = true; }
const glide = p => { p = clamp(p); return p < .5 ? 8 * p ** 4 : 1 - Math.pow(-2 * p + 2, 4) / 2; };

/* ---------- opening a lesson and coming back ---------- */
function open(c){
  if (opened) return; if (c.stays) return c.go(); if (!gl || CALM) return leave(c);
  opened = c; focus = null; morph(.62, x => 0); home.classList.add("opening"); setTimeout(() => leave(c), 640);
}
function leave(c){ root.style.setProperty("--flood", c.bg); c.go(); }
function visit(){ // called when the page changes
  const on = !home.hidden; document.body.classList.toggle("on-wall", on);
  if (on) { signed(); size(); if (opened) { const c = opened; cards.forEach(x => pose(x, x === c ? "open" : shape(), now(), x.p)); opened = null; morph(.8, () => 0); } home.classList.remove("opening"); if (!run) { run = true; last = 0; requestAnimationFrame(frame); } if (/^#daily/.test(location.hash)) today(true); }
  else { run = false; if (!drawer.hidden) { drawer.classList.remove("on"); drawer.hidden = true; } }
}

/* ---------- drawing everything ---------- */
let run = false, rim = 0, last = 0, slow = 0, tick = 0, turn = 0;
const smooth = { x: 0, y: 0 };
function strip(fn, a, b, w, n = 160){ const v = []; for (let i = 0; i <= n; i++) { const x = mix(a, b, i / n), p = fn(x), q = fn(x + .01), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; v.push(p[0] - dy / l * w, p[1] + dx / l * w, p[2] || 0, p[0] + dy / l * w, p[1] - dx / l * w, p[2] || 0); } return new Float32Array(v); }
function stroke(v, col, a){ if (a < .01) return; gl.useProgram(lineProg); gl.uniform4f(lun.V, D, W / 2, H / 2, 0); gl.uniform4f(lun.col, ...col, a); gl.bindVertexArray(vaoL); gl.bindBuffer(gl.ARRAY_BUFFER, bufL); gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, v.length / 3); }
const shown = { first: 0, derivatives: 0, integrals: 0, limits: 0, applications: 0, series: 0 }, CREAM = [.953, .925, .867], RED = [.949, .286, .184], GOLD = [.94, .725, .227];
function frame(ms){
  if (!run) return; requestAnimationFrame(frame); if (document.hidden) return;
  const dt = last ? Math.min(.05, (ms - last) / 1000) : .016; if (last) { slow = mix(slow, ms - last, .04); if (big && ++tick > 90 && slow > 27) { big = false; size(); } } last = ms; step(dt);
}
let step = function(dt, at){
  const T = at === undefined ? now() : at, t = CALM ? 4 : T, m = shape();
  if (!hold) { const f = Math.exp(-dt * 3); U.x += U.vx * dt; U.y += U.vy * dt; U.u += U.v * dt; U.vx *= f; U.vy *= f; U.v *= f;
    if (!CALM && !focus && m === "all") { U.x -= dt * .07; U.y += dt * .035; } if (!CALM && m === "series") U.u += dt * .16; if (!CALM && m === "limits") U.u += dt * .12; if (!CALM && (m === "derivatives" || m === "integrals")) U.u += dt * .06; }
  mouse.on = mix(mouse.on, mouse.to, 1 - Math.exp(-dt * 6)); smooth.x = mix(smooth.x, clamp(U.vx * .11, -1, 1), 1 - Math.exp(-dt * 9)); smooth.y = mix(smooth.y, clamp(U.vy * .11, -1, 1), 1 - Math.exp(-dt * 9));
  for (const c of cards) {
    pose(c, opened === c ? "open" : opened ? (m === "list" ? "list" : m) : m, t, target); const p = CALM ? 1 : glide((T - c.t0) / LONG);
    if (p >= 1) c.p.set(target); else for (let i = 0; i < NP; i++) c.p[i] = mix(c.from[i], target[i], p); if (p > 0 && p < 1 && !opened) c.p[2] += Math.sin(p * Math.PI) * .8 * ((c.k % 3) - .6);
    c.lift = mix(c.lift, c === focus && m !== "first" && m !== "list" && !opened ? 1 : 0, 1 - Math.exp(-dt * 10));
  }
  for (const k in shown) shown[k] = CALM ? +(m === k) : mix(shown[k], m === k && !opened ? 1 : 0, 1 - Math.exp(-dt * 4));
  // new pictures: the one under the pointer every frame, the others in turn
  const q = cards.filter(c => c.p[13] > .02 && Math.abs(c.p[0]) - Math.abs(c.p[3]) < W * .62 && Math.abs(c.p[1]) - Math.abs(c.p[7]) < H * .62 && Math.abs(c.p[7]) > .04);
  const never = q.filter(c => !c.fresh), due = CALM ? never : never.length ? never.slice(0, 5) : q.sort((a, b) => a.fresh - b.fresh).slice(0, big ? 3 : 1); due.forEach(c => paint(c, t + c.k * .37)); const hot = opened || focus; if (hot && !CALM && !due.includes(hot)) paint(hot, t + hot.k * .37);
  if (!never.length && q.length) home.classList.add("ready");
  gl.clearColor(...BG, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  if (shown.limits > .01) { const P = wide ? [W * .43, H * .16] : [W * .38, H * .27], r = .05 + .012 * Math.sin(t * 3); stroke(strip(a => [P[0] + r * Math.cos(a), P[1] + r * Math.sin(a), -.6], 0, TAU + .1, .009, 60), GOLD, shown.limits); }
  if (shown.applications > .01) { const y = wide ? 0 : .25; stroke(strip(x => [x * -.0, x * .966 + y, x * .26 - 1], -H * .5, H * .5, .006, 8), CREAM, shown.applications * .6); }
  if (shown.integrals > .01) stroke(strip(x => [x, BASE() + rise(x, t), .01], -W * .55, W * .55, .02), RED, shown.integrals); // behind the bars, so the titles stay clear
  gl.useProgram(prog); gl.bindVertexArray(vaoQ); gl.uniform4f(uni.V, D, W / 2, H / 2, 0); gl.uniform3f(uni.fog, ...BG); gl.uniform1i(uni.tex, 0); rim = mix(rim, opened ? 0 : m === "all" ? 1 : .25, 1 - Math.exp(-dt * 4)); gl.uniform1f(uni.rim, rim); const move = m === "all" ? 1 : 0; gl.uniform2f(uni.pan, smooth.x * move, smooth.y * move);
  cards.sort((a, b) => (a === opened) - (b === opened) || (a.p[2] + a.lift * .6) - (b.p[2] + b.lift * .6));
  for (const c of cards) {
    const p = c.p; if (p[13] < .01) continue; const g = 1 + c.lift * .07, X = [p[3] * g, p[4] * g, p[5] * g], Y = [p[6] * g, p[7] * g, p[8] * g], w = 2 * Math.hypot(...X), h = 2 * Math.hypot(...Y); if (w < .004 || h < .004) continue;
    const nz = Math.abs(X[0] * Y[1] - X[1] * Y[0]) / (w * h / 4), tip = (Y[2] / h) * -.5 + (X[2] / w) * -.35;
    gl.uniform3f(uni.P, p[0], p[1], p[2] + c.lift * .3); gl.uniform3f(uni.X, ...X); gl.uniform3f(uni.Y, ...Y); gl.uniform4f(uni.uv, p[9], p[10], p[11], p[12]); gl.uniform2f(uni.size, w, h); gl.uniform1f(uni.a, p[13]); gl.uniform1f(uni.shade, clamp(.62 + .38 * nz + tip, .35, 1.08)); gl.uniform1f(uni.blur, clamp(-p[2] * .7 - .7, 0, 4) * (m === "all" ? 1 : .35)); gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.drawArrays(gl.TRIANGLES, 0, setup.n);
  }
  if (shown.derivatives > .01) stroke(strip(x => [x, ride(x, t) + LINE(), -.06 * x * x], -W * .62, W * .62, .017), RED, shown.derivatives);
  if (shown.integrals > .01) { stroke(strip(x => [x, BASE(), .01], -W * .55, W * .55, .006, 2), CREAM, shown.integrals); }
  if (shown.first > .01) { stroke(strip(x => [x, FLOOR() + first(x, t) + .012, .01], -W * .52, W * .52, .016, 220), CREAM, shown.first); }
  count(m, t); if (m === "first") letters(t);
};
/* the live number for each shape */
let saidN = "", saidT = 0;
function count(m, t){
  if (performance.now() - saidT < 90) return; saidT = performance.now(); let s = ""; const f = (x, d = 2) => x.toFixed(d).replace("-", "−"), mid = byTopic(m).reduce((a, c) => !a || Math.abs(c.p[0]) < Math.abs(a.p[0]) ? c : a, null);
  if (m === "all") s = `x ${f(-U.x)}  y ${f(-U.y)}`;
  if (m === "limits") s = say("distance", "зай") + " = " + Math.pow(.6, Math.max(0, U.u)).toFixed(U.u > 9 ? 6 : 3);
  if (m === "derivatives" && mid) s = say("slope", "налалт") + " = " + f(mid.p[4] / mid.p[3]);
  if (m === "integrals") { let a = 0, i = 0; byTopic(m).forEach(c => { const l = Math.max(-W / 2, c.p[0] - c.p[3]), r = Math.min(W / 2, c.p[0] + c.p[3]); if (r > l) { a += (r - l) * 2 * c.p[7]; i++; } }); s = say("area", "талбай") + " ≈ " + f(a); }
  if (m === "applications") s = say("angle", "өнцөг") + " = " + Math.round((((-U.u * 45 + (CALM ? 0 : t * .1) / TAU * 360) % 360) + 360) % 360) + "°";
  if (m === "series") { const n = Math.max(1, Math.floor(U.u) + 4); s = "1/2 + 1/4 + … = " + (1 - Math.pow(2, -n)).toFixed(Math.min(9, 3 + Math.floor(n / 3))); }
  if (s !== saidN) num.textContent = saidN = s;
}
/* first page: the width of each letter follows the curve above it */
const word = $("frWord"); word.innerHTML = [..."Professor Calc"].map(l => l === " " ? "<i> </i>" : `<span>${l}</span>`).join(""); const spans = [...word.querySelectorAll("span")]; let lx = null;
function letters(t){ const w = innerWidth; if (!lx || lx.w !== w) { lx = spans.map(s => { const r = s.getBoundingClientRect(); return (r.left + r.width / 2) / PX - W / 2; }); lx.w = w; } spans.forEach((s, i) => { s.style.fontVariationSettings = `"wdth" ${mix(75, 150, clamp((first(lx[i], t) / H - .13) / .30)).toFixed(1)}`; }); }

/* ---------- moving it by hand ---------- */
let hold = null, went = 0; const pts = new Map(), toWorld = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / PX - W / 2, H / 2 - (ev.clientY - r.top) / PX]; };
function hit(x, y){ // the front card under a point of the screen
  let best = null; for (const c of cards) { const p = c.p; if (p[13] < .4) continue; const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const X = p[0] + a * p[3] + b * p[6], Y = p[1] + a * p[4] + b * p[7], Z = p[2] + a * p[5] + b * p[8], k = D / (D - Z); return [X * k, Y * k]; }); let s = 0; for (let i = 0; i < 4; i++) { const A = q[i], B = q[(i + 1) % 4]; s += Math.sign((B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0])); } if (Math.abs(s) === 4 && (!best || p[2] > best.p[2])) best = c; } return best;
}
const perCard = () => ({ limits: W * .25, derivatives: 1.4, integrals: 1.3, applications: 1.1, series: 1.1 }[mode] || 1);
function push(dx, dy, dt){ // dx, dy in card widths
  if (mode === "all") { U.x += dx; U.y += dy; if (dt) { U.vx = mix(U.vx, dx / dt, .5); U.vy = mix(U.vy, dy / dt, .5); } return; }
  const d = (mode === "limits" ? -dx + dy : mode === "series" ? -dx + dy : -dx) / perCard(); U.u += d; if (dt) U.v = mix(U.v, d / dt, .5);
}
cv.addEventListener("pointerdown", ev => { if (stage === "first" || opened) return; cv.setPointerCapture(ev.pointerId); hold = { x: ev.clientX, y: ev.clientY, t: performance.now(), c: hit(...toWorld(ev)) }; went = 0; U.vx = U.vy = U.v = 0; home.classList.add("grab"); });
addEventListener("pointermove", ev => { if (!run) return; const [x, y] = toWorld(ev); mouse.x = x; mouse.y = y; if (ev.pointerType === "mouse") mouse.to = 1;
  if (hold) { const dx = ev.clientX - hold.x, dy = ev.clientY - hold.y, n = performance.now(); went += Math.hypot(dx, dy); push(dx / PX, -dy / PX, Math.max(.008, (n - hold.t) / 1000)); hold.x = ev.clientX; hold.y = ev.clientY; hold.t = n; if (went > 8) focus = null; return; }
  if (ev.pointerType === "mouse" && stage !== "first" && !listOn && !opened) { focus = ev.target === cv ? hit(x, y) : null; cv.style.cursor = focus ? "pointer" : "grab"; } });
const drop = ev => { if (!hold) return; const h = hold; hold = null; home.classList.remove("grab"); if (performance.now() - h.t > 90) U.vx = U.vy = U.v = 0; if (went <= 8 && ev.type === "pointerup" && h.c) open(h.c); };
cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop); document.documentElement.addEventListener("pointerleave", () => { mouse.to = 0; if (!listOn) focus = null; });
cv.addEventListener("wheel", ev => { ev.preventDefault(); if (stage === "first") return enter(); const k = ev.deltaMode ? 30 : 1; if (mode === "all") { U.vx -= ev.deltaX * k / PX * 2.6; U.vy += ev.deltaY * k / PX * 2.6; } else U.v += (ev.deltaY + ev.deltaX) * k / PX * 1.6; }, { passive: false });
cv.addEventListener("keydown", ev => { const d = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (d) { ev.preventDefault(); if (mode === "all") { U.vx += d[0] * 3.2; U.vy += d[1] * 3.2; } else U.v += (d[1] - d[0]) * 3; focus = null; } if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); const c = hit(0, 0); if (c) open(c); } });

/* ---------- the first page ---------- */
function enter(){ if (stage !== "first") return; stage = "all"; try { sessionStorage.setItem("pc-opened", "1"); } catch (e) {} mouse.to = 0; root.classList.remove("fronted"); front.classList.add("out"); front.inert = true; $("app").inert = false; morph(1.7, c => c.k * .022); setTimeout(() => front.remove(), CALM ? 0 : 900); cv.focus({ preventScroll: true }); window.pcOpened = true; dispatchEvent(new Event("pc-opened")); }
if ($("frEnter")) $("frEnter").onclick = enter; addEventListener("pc-signed-in", enter);
if (stage === "first") { $("app").inert = true; } else front.remove();
addEventListener("hashchange", () => { if (stage === "first" && location.hash && location.hash !== "#home") enter(); });

/* ---------- start ---------- */
const wrapFn = (name, fn) => { const old = window[name]; window[name] = function(...a){ const r = old.apply(this, a); fn(); return r; }; };
{ const old = TG.setUser; TG.setUser = n => { old(n); setTimeout(signed, 0); }; } wrapFn("route", visit); wrapFn("applyLang", words);
cv.addEventListener("webglcontextlost", ev => { ev.preventDefault(); run = false; }); cv.addEventListener("webglcontextrestored", () => { setup(); visit(); });
addEventListener("resize", () => { size(); lx = null; });
words();
if (gl) setup(); else { listOn = true; home.classList.add("listing", "ready"); stage === "first" && enter(); step = () => {}; $("wallView").hidden = true; words(); }
size();
Promise.race([new Promise(r => setTimeout(r, 2500)), Promise.all([document.fonts.load('600 40px "PC Sans"', "Aa Хө"), document.fonts.load('italic 600 40px "STIX Two Text"', "x3∫")])]).then(() => { cards.forEach(c => { pose(c, shape(), now(), c.p); }); visit(); });
})();
