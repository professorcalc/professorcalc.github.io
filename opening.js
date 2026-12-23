/* The first page: a 3D roller coaster made of dots on a plain dark blue background. The train waits on the top
   of the first hill; pressing it takes you down the hill in the front seat, and then Sign up and Log in appear.
   Plain WebGL, no library. Leaving the page, the coaster settles next to the home page heading, where it can be
   turned by dragging. Without WebGL the buttons are simply there from the start. */
(() => {
const slot = document.getElementById("ride3d"), root = document.documentElement, front = document.getElementById("front");
const onFront = root.classList.contains("fronted");
const end = () => { window.pcOpened = true; dispatchEvent(new Event("pc-opened")); };
if (!slot || !front) { root.classList.remove("fronted"); return end(); }
const cv = document.createElement("canvas");
let gl = cv.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = p => { p = clamp(p); return p * p * (3 - 2 * p); }, mix = (a, b, p) => a + (b - a) * p;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), mix3 = (a, b, p) => a.map((x, i) => mix(x, b[i], p));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };

/* ---------- the track: a closed curve over the paper ---------- */
const hump = (u, c, w) => { let d = Math.abs(u - c); d = Math.min(d, 1 - d); return Math.exp(-d * d / (2 * w * w)); };
const height = u => .42 + 2.35 * hump(u, .15, .05) + 1.5 * hump(u, .4, .043) + .95 * hump(u, .6, .034) + .5 * hump(u, .78, .032);
const loopAt = u => { const a = u * TAU; return [3.5 * Math.cos(a) + .25 * Math.cos(3 * a), height(((u % 1) + 1) % 1), 2.05 * Math.sin(a) - .42 * Math.sin(2 * a)]; };
const M = 480;
const at = loopAt, F = [], LEN = [0];
for (let i = 0; i < M; i++) {
  const u = i / M, e = 1 / M, p = at(u), T = unit(sub(at(u + e), at(u - e)));
  const h0 = Math.atan2(...[2, 0].map(k => sub(p, at(u - 6 * e))[k])), h1 = Math.atan2(...[2, 0].map(k => sub(at(u + 6 * e), p)[k]));
  let turn = h1 - h0; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  const bank = clamp(turn * 2.2, -.55, .55), S0 = unit(cross(T, [0, 1, 0])), N0 = cross(S0, T);
  const N = unit(add(N0.map(x => x * Math.cos(bank)), S0, Math.sin(bank))), S = cross(T, N);
  F.push({ p, T, N, S, slope: T[1] / Math.hypot(T[0], T[2]) });
}
for (let i = 1; i <= M; i++) LEN.push(LEN[i - 1] + Math.hypot(...sub(F[i % M].p, F[i - 1].p)));
const TOTAL = LEN[M];
function frame(s){ // everything at distance s along the track
  s = ((s % TOTAL) + TOTAL) % TOTAL; let lo = 0, hi = M; while (hi - lo > 1) { const m = (lo + hi) >> 1; LEN[m] <= s ? lo = m : hi = m; }
  const k = (s - LEN[lo]) / (LEN[lo + 1] - LEN[lo] || 1), a = F[lo], b = F[(lo + 1) % M];
  return { p: mix3(a.p, b.p, k), T: unit(mix3(a.T, b.T, k)), N: unit(mix3(a.N, b.N, k)), S: unit(mix3(a.S, b.S, k)), slope: mix(a.slope, b.slope, k) };
}
const TOP = Math.max(...F.map(f => f.p[1])) + .12;
const speed = s => Math.sqrt(1.1 + 9.2 * (TOP - frame(s).p[1])); // higher is slower, as on a real one

/* ---------- shapes: position, normal, colour ---------- */
const RED = [.72, .22, .18], GOLD = [.886, .773, .549], CREAM = [.97, .94, .87], BLUE = [.30, .42, .60], WOOD = [.93, .76, .45];
const mesh = () => ({ v: [], i: [] });
function face(m, a, b, c, d, n, col){ const k = m.v.length / 9; [a, b, c, d].forEach(p => m.v.push(...p, ...n, ...col)); m.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
function box(m, o, X, Y, Z, col){ // o is the middle; X, Y, Z are half edges
  const P = (x, y, z) => add(add(add(o, X, x), Y, y), Z, z);
  [[X, Y, Z], [Y, Z, X], [Z, X, Y]].forEach(([A, B, C]) => [1, -1].forEach(s => {
    const q = (a, b) => add(add(add(o, A, a), B, b), C, s); face(m, q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), unit(C.map(x => x * s)), col); }));
}
function tube(m, path, r, col, sides = 6){ // path: [{p, N, S}]
  const k = m.v.length / 9, n = path.length;
  path.forEach(f => { for (let j = 0; j < sides; j++) { const a = j / sides * TAU, d = add(f.N.map(x => x * Math.cos(a)), f.S, Math.sin(a)); m.v.push(...add(f.p, d, r), ...d, ...col); } });
  for (let i = 0; i < n; i++) for (let j = 0; j < sides; j++) { const a = k + i * sides + j, b = k + i * sides + (j + 1) % sides, c = k + (i + 1) % n * sides + j, d = k + (i + 1) % n * sides + (j + 1) % sides; m.i.push(a, b, c, c, b, d); }
}
const HALF = .15;
function trackMesh(){
  const m = mesh();
  [-1, 1].forEach(sd => tube(m, F.map(f => ({ p: add(f.p, f.S, sd * HALF), N: f.N, S: f.S })), .026, RED));
  tube(m, F.map(f => ({ p: add(f.p, f.N, -.13), N: f.N, S: f.S })), .036, BLUE);
  for (let s = 0; s < TOTAL - .1; s += .24) { const f = frame(s); box(m, add(f.p, f.N, -.045), f.S.map(x => x * (HALF + .03)), f.N.map(x => x * .014), f.T.map(x => x * .032), CREAM); }
  for (let s = .2; s < TOTAL - .2; s += .92) {
    const f = frame(s), o = add(f.p, f.N, -.15), side = unit([f.S[0], 0, f.S[2]]);
    if (o[1] < .16) continue;
    [-1, 1].forEach(sd => { const foot = add([o[0], 0, o[2]], side, sd * (.1 + o[1] * .13)), d = sub(o, foot), D = unit(d), A = unit(cross(D, [f.T[0], 0, f.T[2]])), B = cross(D, A); box(m, add(foot, d, .5), A.map(x => x * .022), d.map(x => x * .5), B.map(x => x * .022), CREAM); });
  }
  return m;
}
const car = mesh(); // built along x forward, y up, z side
{ const B = (x, y, z, hx, hy, hz, c) => box(car, [x, y, z], [hx, 0, 0], [0, hy, 0], [0, 0, hz], c);
  B(0, .06, 0, .27, .02, .15, RED); B(0, .14, .15, .27, .08, .015, RED); B(0, .14, -.15, .27, .08, .015, RED); B(.27, .13, 0, .02, .09, .165, RED); B(-.25, .19, 0, .025, .13, .15, GOLD);
  B(.292, .13, 0, .004, .035, .1, GOLD); B(0, .21, .153, .27, .012, .02, GOLD); B(0, .21, -.153, .27, .012, .02, GOLD); }

/* ---------- shaders ---------- */
function prog(vs, fs){
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, "precision highp float;uniform mat4 uV;uniform vec4 uFit;uniform float uF;" + s); gl.compileShader(o); gl.attachShader(p, o); });
  gl.bindAttribLocation(p, 0, "aP"); gl.bindAttribLocation(p, 1, "aN"); gl.bindAttribLocation(p, 2, "aC");
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  p.u = n => p[n] || (p[n] = gl.getUniformLocation(p, n)); return p;
}
// uFit places the picture on the screen: scale x, y and middle x, y
const CAM = "vec4 cam(vec4 w,out float d){vec4 e=uV*w;d=-e.z;return vec4(e.x*uF*uFit.x+uFit.z*d,e.y*uF*uFit.y+uFit.w*d,(-e.z-.12)*1.002-.06,d);}";
let solid, dots;
try {
solid = prog(CAM + "attribute vec3 aP,aN,aC;uniform mat4 uO;varying vec3 vN,vC;void main(){vN=(uO*vec4(aN,0.)).xyz;vC=aC;float d;gl_Position=cam(uO*vec4(aP,1.),d);}",
  `varying vec3 vN,vC;void main(){
  float l=dot(normalize(vN),normalize(vec3(-.5,.8,-.32)));float s=l>.4?1.:l>-.05?.83:.62;          // three flat tones, like marker
  if(l<=-.05&&fract((gl_FragCoord.x+gl_FragCoord.y)/8.)<.28)s=.5;
  gl_FragColor=vec4(vC*s,1.);}`);
dots = prog(CAM + `attribute vec3 aP,aN,aC;uniform mat4 uO;uniform float uIn,uPx,uNear;varying vec3 vC;varying float vA;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.54);}
  void main(){float r=h(aP),q=h(aP.zxy),k=clamp(uIn*1.7-r*.7,0.,1.);k=k*k*(3.-2.*k);
  float a=r*6.283+(1.-k)*2.,b=q*2.-1.;vec3 far=vec3(cos(a)*sqrt(1.-b*b),b,sin(a)*sqrt(1.-b*b))*(5.+3.*q);
  vec4 w=uO*vec4(aP,1.);w.xyz=mix(far,w.xyz,k);float d;gl_Position=cam(w,d);gl_PointSize=uPx*(.7+.8*q)*mix(1.,clamp(7./max(d,.2),.6,5.),uNear);vC=aC;vA=mix(.35,1.,k)*(.45+.55*r);}`,
  "varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.28,.5,d))*vA;gl_FragColor=vec4(vC*a,a);}");
} catch (e) { console.warn(e); gl = null; }
const G = {};
if (gl) {
const up = G.up = m => { const v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.i), gl.STATIC_DRAW); return { v, i, n: m.i.length, verts: m.v.length / 9}; };
G.car = up(car);
{ // dots spread evenly over the track
  const { v, i } = trackMesh(), at = k => v.slice(i[k] * 9, i[k] * 9 + 9), sum = [0], out = mesh();
  for (let k = 0; k < i.length; k += 3) { const [a, b, c] = [at(k), at(k + 1), at(k + 2)]; sum.push(sum[k / 3] + Math.hypot(...cross(sub(b, a), sub(c, a)))); }
  const all = sum[sum.length - 1], COUNT = 20000;
  for (let n = 0, k = 0; n < COUNT; n++) { const w = (n + .5) / COUNT * all; while (sum[k + 1] < w) k++; let p = Math.random(), q = Math.random(); if (p + q > 1) { p = 1 - p; q = 1 - q; } const [a, b, c] = [at(k * 3), at(k * 3 + 1), at(k * 3 + 2)]; out.v.push(...a.map((x, j) => x + (b[j] - x) * p + (c[j] - x) * q)); }
  G.dots = up(out);
}
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
}

/* ---------- one picture ---------- */
const REST = { yaw: -.55, pitch: .42, f: 2.75 };
const PEAK = LEN[72] + .64, CARS = [0, -.64, -1.28]; // the train parked across the top of the first hill
const S = { s: PEAK, ...REST, fit: [1, 1, 0, 0], ride: 0, into: 1 }; // ride: 1 in the front seat, 0 looking from outside; into: the dots flying in
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function view(eye, to, upv){ const z = unit(sub(eye, to)), x = unit(cross(upv, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]; }
function bind(g){ gl.bindBuffer(gl.ARRAY_BUFFER, g.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i); [0, 1, 2].forEach(a => { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, a * 12); }); }
function render(){
  if (!gl) return;
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const D = 13.5, c = Math.cos(S.pitch), out = { eye: [D * c * Math.sin(S.yaw), .9 + D * Math.sin(S.pitch), D * c * Math.cos(S.yaw)], to: [0, .9, 0], up: [0, 1, 0] };
  let cam = out;
  if (S.ride > 0) {
    const a = frame(S.s - .02), b = frame(S.s + 1.3), eye = add(a.p, a.N, .5), to = mix3(add(b.p, b.N, .3), add(eye, a.T, 1.3), .55), k = S.ride;
    cam = { eye: mix3(out.eye, eye, k), to: mix3(out.to, to, k), up: unit(mix3(out.up, a.N, k)) };
  }
  const V = S.V = view(cam.eye, cam.to, cam.up);
  const use = (p, O) => { gl.useProgram(p); gl.uniformMatrix4fv(p.u("uV"), false, V); gl.uniform4fv(p.u("uFit"), S.fit); gl.uniform1f(p.u("uF"), S.f); gl.uniformMatrix4fv(p.u("uO"), false, O); };
  gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE); // the dots add up like light
  use(dots, ID); gl.uniform1f(dots.u("uIn"), S.into); gl.uniform1f(dots.u("uPx"), d * clamp(w * S.fit[0] / d / 330, .9, 2.5)); gl.uniform1f(dots.u("uNear"), S.ride);
  bind(G.dots); gl.drawArrays(gl.POINTS, 0, G.dots.verts);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST);
  if (S.into > .95) CARS.forEach(k => { const f = frame(S.s + k), o = add(f.p, f.N, .02); use(solid, [...f.T, 0, ...f.N, 0, ...f.S, 0, ...o, 1]); bind(G.car); gl.drawElements(gl.TRIANGLES, G.car.n, gl.UNSIGNED_SHORT, 0); });
}
function onScreen(p){ // where a point of the picture is on the page
  const V = S.V, v = [0, 1, 2].map(i => V[i] * p[0] + V[i + 4] * p[1] + V[i + 8] * p[2] + V[i + 12]);
  return [(v[0] * S.f * S.fit[0] / -v[2] + S.fit[2] + 1) / 2 * innerWidth, (1 - v[1] * S.f * S.fit[1] / -v[2] - S.fit[3]) / 2 * innerHeight];
}

/* ---------- turning it, and resting on the home page ---------- */
let vel = 0, held = false, lx = 0, ly = 0, seen = true, last = 0, stage = "home", ride = 0, on = false;
const roll = dt => { S.s = (S.s + speed(S.s - .6) * dt) % TOTAL; };
const turnable = () => stage === "home" || stage === "front" && !ride;
cv.tabIndex = 0; cv.setAttribute("role", "img");
cv.addEventListener("pointerdown", e => { if (!turnable()) return; held = true; lx = e.clientX; ly = e.clientY; vel = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (!held) return; const d = (e.clientX - lx) * -.008; S.yaw += d; vel = d * 60; if (e.pointerType === "mouse") S.pitch = clamp(S.pitch + (e.clientY - ly) * .006, .1, 1.3); lx = e.clientX; ly = e.clientY; if (calm) render(); });
["pointerup", "pointercancel"].forEach(n => cv.addEventListener(n, () => { held = false; }));
cv.addEventListener("keydown", e => { const k = { ArrowLeft: .25, ArrowRight: -.25 }[e.key]; if (k && turnable()) { e.preventDefault(); S.yaw += k; render(); } });
new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen && stage === "home") render(); }).observe(slot);
const label = () => cv.setAttribute("aria-label", root.lang === "mn" ? "Эргүүлж болдог 3D галзуу хулгана" : "A 3D roller coaster. Drag it, or use the arrow keys, to turn it.");
label(); new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ["lang"] });
function turn(dt){ if (!held) { S.yaw += vel * dt; vel *= Math.pow(.12, dt); S.pitch += (REST.pitch - S.pitch) * Math.min(1, dt * 2); S.yaw += .09 * dt; } }
function rest(){ stage = "home"; Object.assign(S, { ride: 0, into: 1, f: REST.f, fit: [1, 1, 0, 0] }); if (gl) slot.appendChild(cv); else slot.hidden = true; render(); }

/* ---------- the first page ---------- */
function fitTo(q, x, y){ const W = innerWidth, H = innerHeight; return [q / W, q / H, x / W * 2 - 1, 1 - y / H * 2]; }
function place(){ // size and middle of the picture
  const W = innerWidth, H = innerHeight;
  return W < 760 ? [W * 1.24, W / 2, H * .36] : [Math.min(W * .74, H * 1.32), W * .64, H * .44];
}
const press = document.getElementById("frRide"); let t0 = 0, leave = 0, big = null;
function start(){ stage = "front"; front.prepend(cv); document.getElementById("app").inert = true; S.into = calm ? 1 : 0; if (!gl) aboard(); }
function aboard(){ ride = 0; S.ride = 0; on = true; front.classList.remove("riding"); front.classList.add("aboard"); if (front.contains(document.activeElement) || document.activeElement === document.body) document.getElementById("frUp").focus({ preventScroll: true }); }
const RIDE = 3.7; // seconds: into the seat, down the hill, back out
function board(){ if (stage !== "front" || on || ride) return; if (calm) return aboard(); ride = performance.now(); front.classList.add("riding"); held = false; vel = 0; }
function frontFrame(now, dt){
  if (!t0) t0 = now;
  const age = (now - t0) / 1000, spot = place();
  S.into = calm ? 1 : clamp(age / 2.4);
  if (ride) {
    const p = (now - ride) / 1000, k = S.ride = Math.min(ease(p / 1.1), ease((RIDE - p) / 1.1)), W = innerWidth, H = innerHeight;
    S.f = mix(REST.f, 1.08, k); roll(dt * .85 * ease((p - .7) / .7));
    S.fit = fitTo(mix(spot[0], Math.max(W, H) * 1.04, k), mix(spot[1], W / 2, k), mix(spot[2], H * .55, k));
    if (p >= RIDE) { S.f = REST.f; aboard(); }
  } else { S.fit = fitTo(...spot); if (!calm) { turn(dt); if (on) roll(dt * .62); } }
  render();
  if (!on && !ride && gl) { // the button sits on the train
    const f = frame(S.s - .64), [x, y] = onScreen(add(f.p, f.N, .16));
    const half = press.lastChild.offsetWidth / 2 + 12; press.lastChild.style.marginLeft = clamp(x, half, innerWidth - half) - x + "px"; // the words stay on the screen
    press.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; press.classList.toggle("ready", S.into === 1);
  }
}
function go(to){ // leave the first page
  if (stage !== "front") return;
  stage = "leaving"; leave = 0; held = false; document.getElementById("app").inert = false;
  try { sessionStorage.setItem("pc-opened", "1"); } catch (e) {}
  if (to) location.hash = to; else scrollTo(0, 0);
  root.classList.remove("fronted"); front.classList.add("out");
  if (calm || !gl) { cv.style.transition = "opacity .5s"; cv.style.opacity = 0; setTimeout(() => { cv.style.cssText = ""; finish(); }, calm ? 0 : 520); }
  else { const [q, x, y] = place(); big = { q, x, y, ...S }; }
}
function finish(){ Object.assign(S, { yaw: REST.yaw, pitch: REST.pitch }); rest(); front.remove(); end(); }
const PULL = 1.3;
function leaving(now, dt){
  if (!leave) leave = now;
  const p = ease((now - leave) / 1000 / PULL), r = slot.getBoundingClientRect();
  roll(dt * .62); Object.assign(S, { into: 1, ride: big.ride * (1 - p), f: mix(big.f, REST.f, p), pitch: mix(big.pitch, REST.pitch, p) });
  const y = big.yaw % TAU; S.yaw = y + Math.atan2(Math.sin(REST.yaw - y), Math.cos(REST.yaw - y)) * p;
  S.fit = fitTo(Math.exp(mix(Math.log(big.q), Math.log(r.width || 300), p)), mix(big.x, r.left + r.width / 2, p), mix(big.y, r.top + r.height / 2, p));
  render(); if (p >= 1) finish();
}
function loop(now){
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (document.hidden || !gl) return;
  if (stage === "leaving") { if (big) leaving(now, dt); return; }
  if (calm && stage !== "front") return;
  if (stage === "front") frontFrame(now, dt); else if (seen) { turn(dt); roll(dt * .62); render(); }
}
addEventListener("resize", () => { if (stage === "front") S.fit = fitTo(...place()); if (stage !== "leaving") render(); });

if (!onFront) { front.remove(); rest(); requestAnimationFrame(loop); return end(); }
start(); S.fit = fitTo(...place()); render(); requestAnimationFrame(loop);
press.onclick = board;
/* the buttons: the account form is ready once the sign-in code has loaded */
const form = login => { let n = 0; (function open(){ if (TG.openGate) { TG.openGate("first"); if (login) document.getElementById("toSignIn").click(); } else if (n++ < 40) setTimeout(open, 150); else go(); })(); };
document.getElementById("frUp").onclick = () => form(false);
["frIn", "frIn2"].forEach(i => { document.getElementById(i).onclick = () => form(true); });
document.getElementById("frLook").onclick = () => go();
addEventListener("pc-signed-in", () => go());
addEventListener("hashchange", () => { if (stage === "front" && location.hash && location.hash !== "#home") go(location.hash); });
})();
