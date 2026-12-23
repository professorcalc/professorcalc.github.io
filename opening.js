/* The opening: a roller coaster ride along a curve, with the slope shown as you go.
   Plain WebGL, no library. At the end the camera pulls back and the whole coaster, standing on
   a sheet of graph paper, settles next to the home page heading, where it can be turned by dragging.
   Without WebGL the page simply shows no coaster. */
(() => {
const slot = document.getElementById("ride3d"), root = document.documentElement;
const end = () => { root.classList.remove("opening"); window.pcOpened = true; dispatchEvent(new Event("pc-opened")); };
if (!slot) return end();
const cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, stencil: true });
if (!gl) { slot.hidden = true; return end(); }
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = p => { p = clamp(p); return p * p * (3 - 2 * p); }, mix = (a, b, p) => a + (b - a) * p;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), mix3 = (a, b, p) => a.map((x, i) => mix(x, b[i], p));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); };

/* ---------- the track: a closed curve over the paper ---------- */
const hump = (u, c, w) => { let d = Math.abs(u - c); d = Math.min(d, 1 - d); return Math.exp(-d * d / (2 * w * w)); };
const height = u => .42 + 2.35 * hump(u, .15, .05) + 1.5 * hump(u, .4, .043) + .95 * hump(u, .6, .034) + .5 * hump(u, .78, .032);
const at = u => { const a = u * TAU; return [3.5 * Math.cos(a) + .25 * Math.cos(3 * a), height(((u % 1) + 1) % 1), 2.05 * Math.sin(a) - .42 * Math.sin(2 * a)]; };
const M = 480, F = [], LEN = [0];
for (let i = 0; i < M; i++) {
  const u = i / M, e = 1 / M, p = at(u), T = unit(sub(at(u + e), at(u - e)));
  const h0 = Math.atan2(...[2, 0].map(k => sub(p, at(u - 6 * e))[k])), h1 = Math.atan2(...[2, 0].map(k => sub(at(u + 6 * e), p)[k]));
  let turn = h1 - h0; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  const bank = clamp(turn * 2.2, -.55, .55), S0 = unit(cross(T, [0, 1, 0])), N0 = cross(S0, T);
  const N = unit(add(N0.map(x => x * Math.cos(bank)), S0, Math.sin(bank))), S = cross(T, N);
  F.push({ p, T, N, S, slope: T[1] / Math.hypot(T[0], T[2]) });
}
for (let i = 1; i <= M; i++) LEN.push(LEN[i - 1] + Math.hypot(...sub(F[i % M].p, F[i - 1].p)));
const TOTAL = LEN[M], TOP = 2.95;
function frame(s){ // everything at distance s along the track
  s = ((s % TOTAL) + TOTAL) % TOTAL; let lo = 0, hi = M; while (hi - lo > 1) { const m = (lo + hi) >> 1; LEN[m] <= s ? lo = m : hi = m; }
  const k = (s - LEN[lo]) / (LEN[lo + 1] - LEN[lo]), a = F[lo], b = F[(lo + 1) % M];
  return { p: mix3(a.p, b.p, k), T: unit(mix3(a.T, b.T, k)), N: unit(mix3(a.N, b.N, k)), S: unit(mix3(a.S, b.S, k)), slope: mix(a.slope, b.slope, k) };
}
const speed = s => Math.sqrt(1.1 + 2 * 4.6 * (TOP - frame(s).p[1])); // higher is slower, as on a real one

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
const track = mesh(), HALF = .15;
[-1, 1].forEach(sd => tube(track, F.map(f => ({ p: add(f.p, f.S, sd * HALF), N: f.N, S: f.S })), .026, RED, true));
tube(track, F.map(f => ({ p: add(f.p, f.N, -.13), N: f.N, S: f.S })), .036, BLUE, true);
for (let s = 0; s < TOTAL - .1; s += .24) { const f = frame(s); box(track, add(f.p, f.N, -.045), f.S.map(x => x * (HALF + .03)), f.N.map(x => x * .014), f.T.map(x => x * .032), CREAM); }
for (let s = .2; s < TOTAL - .2; s += .92) { // legs down to the paper
  const f = frame(s), o = add(f.p, f.N, -.15), side = unit([f.S[0], 0, f.S[2]]);
  if (o[1] < .16) continue;
  [-1, 1].forEach(sd => { const foot = add([o[0], 0, o[2]], side, sd * (.1 + o[1] * .13)), d = sub(o, foot), D = unit(d), A = unit(cross(D, [f.T[0], 0, f.T[2]])), B = cross(D, A); box(track, add(foot, d, .5), A.map(x => x * .022), d.map(x => x * .5), B.map(x => x * .022), CREAM); });
}
{ // a pencil left on the paper
  const a = [-1.5, .13, -.32], d = unit([1, 0, .3]), S = unit(cross(d, [0, 1, 0])), ring = (t, r) => [0, 1, 2, 3, 4, 5].map(j => add(add(add(a, d, t), [0, 1, 0], r * Math.cos(j / 6 * TAU)), S, r * Math.sin(j / 6 * TAU)));
  [[-.16, .1, 0, .1, RED], [0, .105, .12, .105, [.6, .62, .66]], [.12, .12, 2.1, .12, GOLD], [2.1, .12, 2.36, .04, WOOD], [2.36, .04, 2.46, .004, [.1, .13, .2]]].forEach(([t0, r0, t1, r1, c]) => { const p = ring(t0, r0), q = ring(t1, r1); for (let j = 0; j < 6; j++) { const k = (j + 1) % 6, n = unit(sub(mix3(p[j], p[k], .5), add(a, d, t0))); face(track, p[j], q[j], q[k], p[k], n, c); } });
}
const car = mesh(); // built along x forward, y up, z side
{ const B = (x, y, z, hx, hy, hz, c) => box(car, [x, y, z], [hx, 0, 0], [0, hy, 0], [0, 0, hz], c);
  B(0, .06, 0, .27, .02, .15, RED); B(0, .14, .15, .27, .08, .015, RED); B(0, .14, -.15, .27, .08, .015, RED); B(.27, .13, 0, .02, .09, .165, RED); B(-.25, .19, 0, .025, .13, .15, GOLD);
  B(.292, .13, 0, .004, .035, .1, GOLD); B(0, .21, .153, .27, .012, .02, GOLD); B(0, .21, -.153, .27, .012, .02, GOLD); }

/* ---------- shaders ---------- */
function prog(vs, fs){
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, "precision highp float;uniform mat4 uV;uniform vec4 uFit;uniform float uF,uFog;" + s); gl.compileShader(o); gl.attachShader(p, o); });
  gl.bindAttribLocation(p, 0, "aP"); gl.bindAttribLocation(p, 1, "aN"); gl.bindAttribLocation(p, 2, "aC");
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  p.u = n => p[n] || (p[n] = gl.getUniformLocation(p, n)); return p;
}
// uFit places the picture on the screen: scale x, y and middle x, y
const CAM = "vec4 cam(vec4 w,out float d){vec4 e=uV*w;d=-e.z;return vec4(e.x*uF*uFit.x+uFit.z*d,e.y*uF*uFit.y+uFit.w*d,(-e.z-.12)*1.002-.06,d);}";
const FOG = "vec3 fog(vec3 c,float d){return mix(c,vec3(.086,.137,.227),uFog*smoothstep(5.,13.,d));}";
let solid, paper;
try {
solid = prog(CAM + "attribute vec3 aP,aN,aC;uniform mat4 uO;uniform float uDrop;varying vec3 vN,vC;varying float vD;void main(){vec4 w=uO*vec4(aP,1.);if(uDrop>.5){w.x+=w.y*.32;w.z+=w.y*.2;w.y=.004;}vN=(uO*vec4(aN,0.)).xyz;vC=aC;gl_Position=cam(w,vD);}",
  FOG + `uniform float uDrop;varying vec3 vN,vC;varying float vD;void main(){
  if(uDrop>.5){gl_FragColor=vec4(0.,0.,0.,.2)*(1.-uFog*smoothstep(5.,13.,vD));return;}
  float l=dot(normalize(vN),normalize(vec3(-.5,.8,-.32)));float s=l>.4?1.:l>-.05?.83:.62;          // three flat tones, like marker
  if(l<=-.05&&fract((gl_FragCoord.x+gl_FragCoord.y)/8.)<.28)s=.5;
  gl_FragColor=vec4(fog(vC*s,vD),1.);}`);
paper = prog(CAM + "attribute vec3 aP;varying vec2 vP;varying float vD;void main(){vP=aP.xz;gl_Position=cam(vec4(aP,1.),vD);}",
  "\n#extension GL_OES_standard_derivatives : enable\n".slice(0, 0) + FOG + `varying vec2 vP;varying float vD;
  float ln(float x,float w){return 1.-smoothstep(w,w+.004+vD*.0022,abs(x));}
  void main(){vec2 g=abs(fract(vP*2.+.5)-.5)*.5;float k=max(ln(g.x,.003),ln(g.y,.003));
  vec3 c=mix(vec3(.972,.945,.878),vec3(.66,.73,.80),k*.75*(1.-smoothstep(9.,18.,vD)*.6));
  c=mix(c,vec3(.30,.36,.46),max(ln(vP.x+4.,.012),ln(vP.y-2.5,.012)));
  gl_FragColor=vec4(fog(c,vD),1.);}`);
} catch (e) { console.warn(e); slot.hidden = true; return end(); }
const up = m => { const v = gl.createBuffer(), i = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.i), gl.STATIC_DRAW); return { v, i, n: m.i.length }; };
const sheet = mesh(), EX = 4.25, EZ = 2.75;
face(sheet, [-EX, 0, -EZ], [EX, 0, -EZ + .1], [EX - .08, 0, EZ], [-EX + .06, 0, EZ + .06], [0, 1, 0], CREAM);
const G = { track: up(track), car: up(car), sheet: up(sheet) };
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

/* ---------- one picture ---------- */
const S = { s: 0, yaw: -.55, pitch: .5, fog: 0, f: 2.6, fit: [1, 1, 0, 0], ride: 0 }; // ride: 1 in the front seat, 0 looking from outside
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function view(eye, to, upv){ const z = unit(sub(eye, to)), x = unit(cross(upv, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]; }
function part(p, g){ gl.bindBuffer(gl.ARRAY_BUFFER, g.v); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.i); [0, 1, 2].forEach(a => { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, a * 12); }); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); }
const CARS = [0, -.64, -1.28];
function render(){
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
  const D = 13.5, c = Math.cos(S.pitch), out = { eye: [D * c * Math.sin(S.yaw), .75 + D * Math.sin(S.pitch), D * c * Math.cos(S.yaw)], to: [0, .75, 0], up: [0, 1, 0] };
  let cam = out;
  if (S.ride > 0) {
    const a = frame(S.s - .02), b = frame(S.s + 1.3), eye = add(a.p, a.N, .4), to = mix3(add(b.p, b.N, .3), add(eye, a.T, 1.3), .55), k = S.ride;
    cam = { eye: mix3(out.eye, eye, k), to: mix3(out.to, to, k), up: unit(mix3(out.up, a.N, k)) };
  }
  const V = view(cam.eye, cam.to, cam.up);
  const use = (p, drop, O) => { gl.useProgram(p); gl.uniformMatrix4fv(p.u("uV"), false, V); gl.uniform4fv(p.u("uFit"), S.fit); gl.uniform1f(p.u("uF"), S.f); gl.uniform1f(p.u("uFog"), S.fog); if (p === solid) { gl.uniform1f(p.u("uDrop"), drop); gl.uniformMatrix4fv(p.u("uO"), false, O); } };
  gl.disable(gl.DEPTH_TEST); use(paper); part(paper, G.sheet);
  const cars = CARS.map(k => { const f = frame(S.s + k), o = add(f.p, f.N, .02); return [...f.T, 0, ...f.N, 0, ...f.S, 0, ...o, 1]; });
  gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); // shadow on the paper, one even tone
  use(solid, 1, ID); part(solid, G.track); cars.forEach(O => { use(solid, 1, O); part(solid, G.car); });
  gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST);
  use(solid, 0, ID); part(solid, G.track); cars.forEach(O => { use(solid, 0, O); part(solid, G.car); });
}

/* ---------- resting on the page: the cars keep going round, drag to turn ---------- */
let vel = 0, held = false, lx = 0, ly = 0, seen = true, last = 0, playing = false;
const roll = dt => { S.s = (S.s + speed(S.s - .6) * dt) % TOTAL; };
function loop(now){
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (playing || !seen || document.hidden || calm) return;
  if (!held) { S.yaw += vel * dt; vel *= Math.pow(.12, dt); S.pitch += (.5 - S.pitch) * Math.min(1, dt * 2); S.yaw += .07 * dt; }
  roll(dt * .62); render();
}
cv.tabIndex = 0; cv.setAttribute("role", "img");
cv.addEventListener("pointerdown", e => { if (playing) return; held = true; lx = e.clientX; ly = e.clientY; vel = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (!held) return; const d = (e.clientX - lx) * -.011; S.yaw += d; vel = d * 60; if (e.pointerType === "mouse") S.pitch = clamp(S.pitch + (e.clientY - ly) * .006, .12, 1.3); lx = e.clientX; ly = e.clientY; if (calm) render(); });
["pointerup", "pointercancel"].forEach(n => cv.addEventListener(n, () => { held = false; }));
cv.addEventListener("keydown", e => { const k = { ArrowLeft: .25, ArrowRight: -.25 }[e.key]; if (k) { e.preventDefault(); S.yaw += k; render(); } });
new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen && !playing) render(); }).observe(slot);
addEventListener("resize", () => { if (!playing) render(); });
const label = () => cv.setAttribute("aria-label", root.lang === "mn" ? "Эргүүлж болдог 3D галзуу хулгана" : "A 3D roller coaster on graph paper. Drag it, or use the arrow keys, to turn it.");
label(); new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ["lang"] });
function rest(){ playing = false; Object.assign(S, { ride: 0, fog: 0, f: 2.6, fit: [1, 1, 0, 0] }); slot.appendChild(cv); last = performance.now(); render(); }

/* ---------- the opening ride ---------- */
const ov = document.getElementById("opening"), START = LEN[Math.round(.108 * M)];
if (!root.classList.contains("opening") || calm || !ov) { S.s = START + 1.2; rest(); requestAnimationFrame(loop); end(); return; }
playing = true;
let mn = false; try { mn = localStorage.getItem("tangent-lang") === "mn"; } catch (e) {}
const say = document.createElement("p"), skip = document.createElement("button");
skip.type = "button"; skip.textContent = mn ? "Алгасах" : "Skip"; say.setAttribute("aria-hidden", "true");
ov.append(cv, say, skip);
S.s = START; S.ride = 1; S.fog = 1;
let t0 = 0, prev = 0, leave = 0, shown = 0, flat = 0, sign = 1;
ov.onclick = () => { leave = leave || performance.now(); };
const word = mn ? "налалт" : "slope";
function slopeText(now){
  const v = frame(S.s).slope;
  if (Math.sign(v) !== sign) { sign = Math.sign(v); flat = now; }      // just went over a peak or through a dip
  if (now - shown < 70) return; shown = now;
  const zero = now - flat < 420 && flat; say.classList.toggle("zero", !!zero);
  say.textContent = `${word} = ${zero ? "0" : v.toFixed(1).replace("-", "−")}`;
}
const PULL = 1.8;
function fitTo(q, x, y){ const W = innerWidth, H = innerHeight; return [q / W, q / H, x / W * 2 - 1, 1 - y / H * 2]; }
function play(now){
  if (!t0) t0 = prev = now;
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  const big = Math.max(innerWidth, innerHeight), T = (now - t0) / 1000;
  if (!leave) {
    S.f = 1.08; S.fit = fitTo(big, innerWidth / 2, innerHeight / 2);
    roll(dt * (.8 + .5 * ease(T / 1.6))); slopeText(now);
    if (S.s > LEN[Math.round(.7 * M)] || T > 7) leave = now;
  } else {
    if (S.fog === 1) { say.remove(); skip.remove(); }
    const raw = (now - leave) / 1000 / PULL, p = ease(raw), r = slot.getBoundingClientRect(), z = ease((raw - .34) / .66);
    roll(dt * mix(1.3, .62, p));
    S.ride = 1 - p; S.fog = Math.min(.999, 1 - p); S.f = mix(1.08, 2.6, p);
    S.fit = fitTo(Math.exp(mix(Math.log(big), Math.log(r.width), z)), mix(innerWidth / 2, r.left + r.width / 2, z), mix(innerHeight / 2, r.top + r.height / 2, z));
    if (raw > .42 && !ov.classList.contains("out")) { ov.classList.add("out"); root.classList.remove("opening"); }
    if (raw >= 1) { rest(); ov.remove(); end(); requestAnimationFrame(loop); return; }
  }
  render(); requestAnimationFrame(play);
}
requestAnimationFrame(play);
})();
