/* The first page: a 3D roller coaster on a plain blue background with Sign up and Log in.
   Plain WebGL, no library. Leaving it, the coaster settles next to the home page heading, where it can be
   turned by dragging. Without WebGL the first page still works, just without the coaster.
   Four designs, picked with <html data-design="a|b|c|d">:
   a the whole coaster in front of the name, b the front seat, c one long curve with its tangent line, d made of dots */
(() => {
const slot = document.getElementById("ride3d"), root = document.documentElement, front = document.getElementById("front");
const DESIGN = root.dataset.design || "a", onFront = root.classList.contains("fronted");
const end = () => { window.pcOpened = true; dispatchEvent(new Event("pc-opened")); };
if (!slot || !front) { root.classList.remove("fronted"); return end(); }
const cv = document.createElement("canvas");
let gl = cv.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, stencil: true });
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = p => { p = clamp(p); return p * p * (3 - 2 * p); }, mix = (a, b, p) => a + (b - a) * p;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), mix3 = (a, b, p) => a.map((x, i) => mix(x, b[i], p));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };

/* ---------- the track: a closed curve over the paper ---------- */
const hump = (u, c, w) => { let d = Math.abs(u - c); d = Math.min(d, 1 - d); return Math.exp(-d * d / (2 * w * w)); };
const height = u => .42 + 2.35 * hump(u, .15, .05) + 1.5 * hump(u, .4, .043) + .95 * hump(u, .6, .034) + .5 * hump(u, .78, .032);
const loopAt = u => { const a = u * TAU; return [3.5 * Math.cos(a) + .25 * Math.cos(3 * a), height(((u % 1) + 1) % 1), 2.05 * Math.sin(a) - .42 * Math.sin(2 * a)]; };
const longAt = u => { const x = -11 + 22 * u; return [x, .9 + 1.75 * Math.exp(-((x + 4.6) ** 2) / 3.1) + 1.15 * Math.exp(-((x - .4) ** 2) / 1.7) + 2.1 * Math.exp(-((x - 5.6) ** 2) / 2.9), 0]; };
const M = 480;
function makeTrack(at, closed){
const F = [], LEN = [0];
for (let i = 0; i < M; i++) {
  const u = i / M, e = 1 / M, p = at(u), T = unit(sub(at(u + e), at(u - e)));
  const h0 = Math.atan2(...[2, 0].map(k => sub(p, at(u - 6 * e))[k])), h1 = Math.atan2(...[2, 0].map(k => sub(at(u + 6 * e), p)[k]));
  let turn = h1 - h0; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  const bank = clamp(turn * 2.2, -.55, .55), S0 = unit(cross(T, [0, 1, 0])), N0 = cross(S0, T);
  const N = unit(add(N0.map(x => x * Math.cos(bank)), S0, Math.sin(bank))), S = cross(T, N);
  F.push({ p, T, N, S, slope: T[1] / Math.hypot(T[0], T[2]) });
}
for (let i = 1; i <= M; i++) LEN.push(LEN[i - 1] + (closed || i < M ? Math.hypot(...sub(F[i % M].p, F[i - 1].p)) : LEN[1] - LEN[0]));
const TOTAL = LEN[M];
function frame(s){ // everything at distance s along the track
  s = ((s % TOTAL) + TOTAL) % TOTAL; let lo = 0, hi = M; while (hi - lo > 1) { const m = (lo + hi) >> 1; LEN[m] <= s ? lo = m : hi = m; }
  const k = (s - LEN[lo]) / (LEN[lo + 1] - LEN[lo] || 1), a = F[lo], b = F[closed ? (lo + 1) % M : Math.min(lo + 1, M - 1)];
  return { p: mix3(a.p, b.p, k), T: unit(mix3(a.T, b.T, k)), N: unit(mix3(a.N, b.N, k)), S: unit(mix3(a.S, b.S, k)), slope: mix(a.slope, b.slope, k) };
}
const TOP = Math.max(...F.map(f => f.p[1])) + .12;
return { F, LEN, TOTAL, frame, closed, speed: s => Math.sqrt(1.1 + 9.2 * (TOP - frame(s).p[1])) }; // higher is slower, as on a real one
}
const LOOP = makeTrack(loopAt, true);

/* ---------- shapes: position, normal, colour ---------- */
const RED = [.72, .22, .18], GOLD = [.886, .773, .549], CREAM = [.97, .94, .87], BLUE = [.30, .42, .60], WOOD = [.93, .76, .45];
const mesh = () => ({ v: [], i: [] });
function face(m, a, b, c, d, n, col){ const k = m.v.length / 9; [a, b, c, d].forEach(p => m.v.push(...p, ...n, ...col)); m.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
function box(m, o, X, Y, Z, col){ // o is the middle; X, Y, Z are half edges
  const P = (x, y, z) => add(add(add(o, X, x), Y, y), Z, z);
  [[X, Y, Z], [Y, Z, X], [Z, X, Y]].forEach(([A, B, C]) => [1, -1].forEach(s => {
    const q = (a, b) => add(add(add(o, A, a), B, b), C, s); face(m, q(-1, -1), q(1, -1), q(1, 1), q(-1, 1), unit(C.map(x => x * s)), col); }));
}
function tube(m, path, r, col, closed, sides = 6){ // path: [{p, N, S}]
  const k = m.v.length / 9, n = path.length;
  path.forEach(f => { for (let j = 0; j < sides; j++) { const a = j / sides * TAU, d = add(f.N.map(x => x * Math.cos(a)), f.S, Math.sin(a)); m.v.push(...add(f.p, d, r), ...d, ...col); } });
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < sides; j++) { const a = k + i * sides + j, b = k + i * sides + (j + 1) % sides, c = k + (i + 1) % n * sides + j, d = k + (i + 1) % n * sides + (j + 1) % sides; m.i.push(a, b, c, c, b, d); }
}
const HALF = .15;
function trackMesh({ F, TOTAL, frame, closed }){
  const m = mesh(), parts = [], mark = f => { const from = m.i.length; f(); parts.push([from, m.i.length - from]); }; // each part can be drawn up to a point
  [-1, 1].forEach(sd => mark(() => tube(m, F.map(f => ({ p: add(f.p, f.S, sd * HALF), N: f.N, S: f.S })), .026, RED, closed)));
  mark(() => tube(m, F.map(f => ({ p: add(f.p, f.N, -.13), N: f.N, S: f.S })), .036, BLUE, closed));
  mark(() => { for (let s = 0; s < TOTAL - .1; s += .24) { const f = frame(s); box(m, add(f.p, f.N, -.045), f.S.map(x => x * (HALF + .03)), f.N.map(x => x * .014), f.T.map(x => x * .032), CREAM); } });
  mark(() => { for (let s = .2; s < TOTAL - .2; s += .92) {
    const f = frame(s), o = add(f.p, f.N, -.15), side = unit([f.S[0], 0, f.S[2]]);
    if (o[1] < .16) continue;
    [-1, 1].forEach(sd => { const foot = add([o[0], 0, o[2]], side, sd * (.1 + o[1] * .13)), d = sub(o, foot), D = unit(d), A = unit(cross(D, [f.T[0], 0, f.T[2]])), B = cross(D, A); box(m, add(foot, d, .5), A.map(x => x * .022), d.map(x => x * .5), B.map(x => x * .022), CREAM); });
  } });
  m.parts = parts; return m;
}
const car = mesh(); // built along x forward, y up, z side
{ const B = (x, y, z, hx, hy, hz, c) => box(car, [x, y, z], [hx, 0, 0], [0, hy, 0], [0, 0, hz], c);
  B(0, .06, 0, .27, .02, .15, RED); B(0, .14, .15, .27, .08, .015, RED); B(0, .14, -.15, .27, .08, .015, RED); B(.27, .13, 0, .02, .09, .165, RED); B(-.25, .19, 0, .025, .13, .15, GOLD);
  B(.292, .13, 0, .004, .035, .1, GOLD); B(0, .21, .153, .27, .012, .02, GOLD); B(0, .21, -.153, .27, .012, .02, GOLD); }

/* ---------- shaders ---------- */
function prog(vs, fs){
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, "precision highp float;uniform mat4 uV;uniform vec4 uFit;uniform float uF,uFog;uniform vec3 uBg;" + s); gl.compileShader(o); gl.attachShader(p, o); });
  gl.bindAttribLocation(p, 0, "aP"); gl.bindAttribLocation(p, 1, "aN"); gl.bindAttribLocation(p, 2, "aC");
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  p.u = n => p[n] || (p[n] = gl.getUniformLocation(p, n)); return p;
}
// uFit places the picture on the screen: scale x, y and middle x, y
const CAM = "vec4 cam(vec4 w,out float d){vec4 e=uV*w;d=-e.z;return vec4(e.x*uF*uFit.x+uFit.z*d,e.y*uF*uFit.y+uFit.w*d,(-e.z-.12)*1.002-.06,d);}";
const FOG = "vec3 fog(vec3 c,float d){return mix(c,uBg,uFog*smoothstep(5.,13.,d));}";
let solid, dots, line;
try {
solid = prog(CAM + "attribute vec3 aP,aN,aC;uniform mat4 uO;uniform float uDrop;varying vec3 vN,vC;varying float vD;void main(){vec4 w=uO*vec4(aP,1.);if(uDrop>.5){w.x+=w.y*.32;w.z+=w.y*.2;w.y=.004;}vN=(uO*vec4(aN,0.)).xyz;vC=aC;gl_Position=cam(w,vD);}",
  FOG + `uniform float uDrop;varying vec3 vN,vC;varying float vD;void main(){
  if(uDrop>.5){gl_FragColor=vec4(0.,0.,0.,.24)*(1.-uFog*smoothstep(5.,13.,vD));return;}
  float l=dot(normalize(vN),normalize(vec3(-.5,.8,-.32)));float s=l>.4?1.:l>-.05?.83:.62;          // three flat tones, like marker
  if(l<=-.05&&fract((gl_FragCoord.x+gl_FragCoord.y)/8.)<.28)s=.5;
  gl_FragColor=vec4(fog(vC*s,vD),1.);}`);
dots = prog(CAM + `attribute vec3 aP,aN,aC;uniform mat4 uO;uniform float uIn,uPx;varying vec3 vC;varying float vA;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.54);}
  void main(){float r=h(aP),q=h(aP.zxy),k=clamp(uIn*1.7-r*.7,0.,1.);k=k*k*(3.-2.*k);
  float a=r*6.283+(1.-k)*2.,b=q*2.-1.;vec3 far=vec3(cos(a)*sqrt(1.-b*b),b,sin(a)*sqrt(1.-b*b))*(5.+3.*q);
  vec4 w=uO*vec4(aP,1.);w.xyz=mix(far,w.xyz,k);float d;gl_Position=cam(w,d);gl_PointSize=uPx*(.7+.8*q);vC=aC;vA=mix(.35,1.,k)*(.45+.55*r);}`,
  "varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.28,.5,d))*vA;gl_FragColor=vec4(vC*a,a);}");
line = prog(CAM + "attribute vec3 aP;varying float vD;void main(){gl_Position=cam(vec4(aP,1.),vD);}", "varying float vD;void main(){gl_FragColor=vec4(.886,.773,.549,1.);}");
} catch (e) { console.warn(e); gl = null; }
const G = {};
if (gl) {
const up = G.up = m => { const v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.i), gl.STATIC_DRAW); return { v, i, n: m.i.length, verts: m.v.length / 9, parts: m.parts || [[0, m.i.length]] }; };
const loopMesh = trackMesh(LOOP);
Object.assign(G, { loop: up(loopMesh), car: up(car) });
if (DESIGN === "d") { // dots spread evenly over the track
  const { v, i } = loopMesh, at = k => v.slice(i[k] * 9, i[k] * 9 + 9), sum = [0], out = mesh();
  for (let k = 0; k < i.length; k += 3) { const [a, b, c] = [at(k), at(k + 1), at(k + 2)]; sum.push(sum[k / 3] + Math.hypot(...cross(sub(b, a), sub(c, a)))); }
  const all = sum[sum.length - 1], COUNT = 15000;
  for (let n = 0, k = 0; n < COUNT; n++) { const w = (n + .5) / COUNT * all; while (sum[k + 1] < w) k++; let p = Math.random(), q = Math.random(); if (p + q > 1) { p = 1 - p; q = 1 - q; } const [a, b, c] = [at(k * 3), at(k * 3 + 1), at(k * 3 + 2)]; out.v.push(...a.map((x, j) => x + (b[j] - x) * p + (c[j] - x) * q)); }
  G.dots = up(out);
}
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
}

/* ---------- one picture ---------- */
const REST = { yaw: -.55, pitch: .42, f: 2.75 };
const S = { s: 0, ...REST, fog: 0, fit: [1, 1, 0, 0], ride: 0, grow: 1, into: 1, wide: 0 }; // ride: 1 in the front seat, 0 looking from outside; wide: the long curve seen from the side
let T = LOOP, G_T = "loop";
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const BG = (getComputedStyle(root).getPropertyValue("--night").trim().match(/[0-9a-f]{2}/gi) || ["0e", "1d", "44"]).map(x => parseInt(x, 16) / 255);
function view(eye, to, upv){ const z = unit(sub(eye, to)), x = unit(cross(upv, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]; }
function bind(g){ gl.bindBuffer(gl.ARRAY_BUFFER, g.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i); [0, 1, 2].forEach(a => { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, a * 12); }); }
function part(g, upto = 1){ bind(g); g.parts.forEach(([from, n]) => { const k = Math.floor(n * upto / 6) * 6; if (k) gl.drawElements(gl.TRIANGLES, k, gl.UNSIGNED_SHORT, from * 2); }); }
const CARS = [0, -.64, -1.28]; let tangent = null;
function render(){
  if (!gl) return;
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
  const D = 13.5, c = Math.cos(S.pitch), out = { eye: [D * c * Math.sin(S.yaw), .9 + D * Math.sin(S.pitch), D * c * Math.cos(S.yaw)], to: [0, .9, 0], up: [0, 1, 0] };
  let cam = out;
  if (S.ride > 0) {
    const a = T.frame(S.s - .02), b = T.frame(S.s + 1.3), eye = add(a.p, a.N, .4), to = mix3(add(b.p, b.N, .3), add(eye, a.T, 1.3), .55), k = S.ride;
    cam = { eye: mix3(out.eye, eye, k), to: mix3(out.to, to, k), up: unit(mix3(out.up, a.N, k)) };
  }
  const V = view(cam.eye, cam.to, cam.up);
  const use = (p, O, drop = 0) => { gl.useProgram(p); gl.uniformMatrix4fv(p.u("uV"), false, V); gl.uniform4fv(p.u("uFit"), S.fit); gl.uniform1f(p.u("uF"), S.f); gl.uniform1f(p.u("uFog"), S.fog); gl.uniform3fv(p.u("uBg"), BG); if (O) gl.uniformMatrix4fv(p.u("uO"), false, O); if (p === solid) gl.uniform1f(p.u("uDrop"), drop); };
  const cars = S.grow < 1 ? [] : CARS.map(k => { const f = T.frame(S.s + k), o = add(f.p, f.N, .02); return [...f.T, 0, ...f.N, 0, ...f.S, 0, ...o, 1]; });
  if (DESIGN === "d") {
    gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE);
    const px = d * clamp(w * S.fit[0] / d / 330, .9, 2.5);
    const go = (g, O) => { use(dots, O); gl.uniform1f(dots.u("uIn"), S.into); gl.uniform1f(dots.u("uPx"), px); bind(g); gl.drawArrays(gl.POINTS, 0, g.verts); };
    go(G.dots, ID); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST);
    if (S.into > .95) cars.forEach(O => { use(solid, O); part(G.car); }); return;
  }
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); // shadow under the track, one even tone
  if (!S.wide) { use(solid, ID, 1); part(G[G_T], S.grow); cars.forEach(O => { use(solid, O, 1); part(G.car); }); }
  gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST);
  use(solid, ID); part(G[G_T], S.grow); cars.forEach(O => { use(solid, O); part(G.car); });
  if (S.wide && cars.length) { // the tangent line at the front car
    const f = T.frame(S.s), o = add(f.p, f.N, .02), n = f.N, t = f.T, L = 1.7, W = .02, q = (a, b) => add(add(add(o, t, a), n, b), [0, 0, 1], .3);
    use(line); gl.bindBuffer(gl.ARRAY_BUFFER, G.tan || (G.tan = gl.createBuffer())); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([q(-L, -W), q(L, -W), q(L, W), q(-L, -W), q(L, W), q(-L, W)].flat()), gl.DYNAMIC_DRAW);
    gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6);
    const e = add(o, n, .95), v = [0, 1, 2].map(i => V[i] * e[0] + V[i + 4] * e[1] + V[i + 8] * e[2] + V[i + 12]);
    tangent = { x: (v[0] * S.f * S.fit[0] / -v[2] + S.fit[2] + 1) / 2 * innerWidth, y: (1 - v[1] * S.f * S.fit[1] / -v[2] - S.fit[3]) / 2 * innerHeight, v: f.slope };
  }
}

/* ---------- turning it, and resting on the home page ---------- */
let vel = 0, held = false, lx = 0, ly = 0, seen = true, last = 0, stage = "home", pace = .62;
const roll = dt => { S.s = (S.s + T.speed(S.s - .6) * dt) % T.TOTAL; };
const turnable = () => stage === "home" || stage === "front" && (DESIGN === "a" || DESIGN === "d");
cv.tabIndex = 0; cv.setAttribute("role", "img");
cv.addEventListener("pointerdown", e => { if (!turnable()) return; held = true; lx = e.clientX; ly = e.clientY; vel = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (!held) return; const d = (e.clientX - lx) * -.008; S.yaw += d; vel = d * 60; if (e.pointerType === "mouse") S.pitch = clamp(S.pitch + (e.clientY - ly) * .006, .1, 1.3); lx = e.clientX; ly = e.clientY; if (calm) render(); });
["pointerup", "pointercancel"].forEach(n => cv.addEventListener(n, () => { held = false; }));
cv.addEventListener("keydown", e => { const k = { ArrowLeft: .25, ArrowRight: -.25 }[e.key]; if (k && turnable()) { e.preventDefault(); S.yaw += k; render(); } });
new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen && stage === "home") render(); }).observe(slot);
const label = () => cv.setAttribute("aria-label", root.lang === "mn" ? "Эргүүлж болдог 3D галзуу хулгана" : "A 3D roller coaster. Drag it, or use the arrow keys, to turn it.");
label(); new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ["lang"] });
function idle(dt){ if (!held) { S.yaw += vel * dt; vel *= Math.pow(.12, dt); S.pitch += (REST.pitch - S.pitch) * Math.min(1, dt * 2); S.yaw += .09 * dt; } roll(dt * pace); }
function rest(){ stage = "home"; T = LOOP; G_T = "loop"; Object.assign(S, { ride: 0, wide: 0, fog: 0, grow: 1, into: 1, f: REST.f, fit: [1, 1, 0, 0] }); if (gl) slot.appendChild(cv); else slot.hidden = true; render(); }

/* ---------- the first page ---------- */
function fitTo(q, x, y){ const W = innerWidth, H = innerHeight; return [q / W, q / H, x / W * 2 - 1, 1 - y / H * 2]; }
function place(){ // size and middle of the picture for each design
  const W = innerWidth, H = innerHeight, phone = W < 760;
  if (DESIGN === "b") return phone ? [H * .96, W / 2, H * .57] : [Math.max(W, H) * 1.02, W * .66, H * .56];
  if (DESIGN === "c") return phone ? [Math.max(W * 3.3, H * 1.35), W / 2, H * .66] : [Math.max(W * 1.02, H * 1.3), W / 2, H * .7];
  if (DESIGN === "d") return phone ? [W * 1.24, W / 2, H * .36] : [Math.min(W * .74, H * 1.32), W * .64, H * .44];
  return phone ? [W * 1.36, W / 2, H * .53] : [Math.min(W * .86, H * 1.42), W / 2, H * .54];
}
const sign = front.querySelector(".fr-slope"); let shown = 0, flat = 0, was = 1, t0 = 0, leave = 0, big = null;
function slopeSign(now, v){
  if (Math.sign(v) !== was) { was = Math.sign(v); flat = now; } // just went over a peak or through a dip
  if (now - shown < 80) return; shown = now;
  const zero = DESIGN === "c" ? Math.abs(v) < .1 : flat && now - flat < 420; sign.classList.toggle("zero", !!zero);
  sign.textContent = `${root.lang === "mn" ? "налалт" : "slope"} = ${zero ? "0" : v.toFixed(1).replace("-", "−")}`;
}
function start(){
  stage = "front"; front.prepend(cv); document.getElementById("app").inert = true;
  if (DESIGN === "b") { S.ride = 1; S.fog = 1; S.f = 1.08; S.s = LOOP.LEN[52]; pace = .72; }
  else if (DESIGN === "c") { T = makeTrack(longAt, false); G.long = G.up(trackMesh(T)); G_T = "long"; Object.assign(S, { wide: 1, yaw: .0, pitch: .1, f: 1.75, s: 5 }); pace = .8; }
  else { S.grow = DESIGN === "a" ? 0 : 1; S.into = DESIGN === "d" ? 0 : 1; S.s = LOOP.LEN[60]; }
  if (calm) { S.grow = S.into = 1; S.s = T.LEN[DESIGN === "c" ? 200 : 90]; }
}
function frontFrame(now, dt){
  if (!t0) t0 = now;
  const age = (now - t0) / 1000;
  S.fit = fitTo(...place());
  if (DESIGN === "a") { S.grow = clamp((age - .15) / 1.9); S.grow = 1 - Math.pow(1 - S.grow, 2); if (S.grow > .9995) S.grow = 1; }
  if (DESIGN === "d") S.into = clamp(age / 2.4);
  if (DESIGN === "a" || DESIGN === "d") { if (S.grow === 1) idle(dt); else S.yaw += .09 * dt; } else roll(dt * pace);
  render();
  if (DESIGN === "b") slopeSign(now, T.frame(S.s).slope);
  if (DESIGN === "c" && tangent) { slopeSign(now, tangent.v); sign.style.visibility = tangent.x < -40 || tangent.x > innerWidth + 40 ? "hidden" : ""; sign.style.transform = `translate(${clamp(tangent.x, 90, innerWidth - 90)}px,${tangent.y}px) translate(-50%,-100%)`; }
}
function go(to){ // leave the first page
  if (stage !== "front") return;
  stage = "leaving"; leave = 0; held = false; document.getElementById("app").inert = false;
  try { sessionStorage.setItem("pc-opened", "1"); } catch (e) {}
  if (to) location.hash = to; else scrollTo(0, 0);
  root.classList.remove("fronted"); front.classList.add("out");
  if (calm || !gl || DESIGN === "c") { cv.style.transition = "opacity .5s"; cv.style.opacity = 0; setTimeout(() => { cv.style.cssText = ""; finish(); }, calm ? 0 : 520); }
  else { const [q, x, y] = place(); big = { q, x, y, ...S }; }
}
function finish(){ Object.assign(S, { yaw: REST.yaw, pitch: REST.pitch }); pace = .62; rest(); front.remove(); end(); }
const PULL = 1.3;
function leaving(now, dt){
  if (!leave) leave = now;
  const p = ease((now - leave) / 1000 / PULL), r = slot.getBoundingClientRect(), z = DESIGN === "b" ? ease((p - .25) / .75) : p;
  roll(dt * mix(pace, .62, p)); Object.assign(S, { grow: 1, into: 1, ride: big.ride * (1 - p), fog: Math.min(.999, big.fog * (1 - p)), f: mix(big.f, REST.f, p), pitch: mix(big.pitch, REST.pitch, p) });
  const y = big.yaw % TAU; S.yaw = y + Math.atan2(Math.sin(REST.yaw - y), Math.cos(REST.yaw - y)) * p;
  S.fit = fitTo(Math.exp(mix(Math.log(big.q), Math.log(r.width || 300), z)), mix(big.x, r.left + r.width / 2, z), mix(big.y, r.top + r.height / 2, z));
  render(); if (p >= 1) finish();
}
function loop(now){
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (document.hidden || !gl) return;
  if (stage === "leaving") { if (big) leaving(now, dt); return; }
  if (calm) return;
  if (stage === "front") frontFrame(now, dt); else if (seen) { idle(dt); render(); }
}
addEventListener("resize", () => { if (stage === "front") S.fit = fitTo(...place()); if (stage !== "leaving") render(); });

if (!onFront) { S.s = LOOP.LEN[90]; front.remove(); rest(); requestAnimationFrame(loop); return end(); }
start(); S.fit = fitTo(...place()); render(); if (calm && tangent) frontFrame(1000, 0); requestAnimationFrame(loop);
/* the buttons: the account form is ready once the sign-in code has loaded */
const form = login => { let n = 0; (function open(){ if (TG.openGate) { TG.openGate("first"); if (login) document.getElementById("toSignIn").click(); } else if (n++ < 40) setTimeout(open, 150); else go(); })(); };
document.getElementById("frUp").onclick = () => form(false);
document.getElementById("frIn").onclick = () => form(true);
document.getElementById("frLook").onclick = () => go();
addEventListener("pc-signed-in", () => go());
addEventListener("hashchange", () => { if (stage === "front" && location.hash && location.hash !== "#home") go(location.hash); });
})();
