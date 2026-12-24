/* The first page: one 3D graph made of dots, on a plain dark blue background. A point waits at the start of a curve
   with its tangent line through it; pressing it takes you along the curve while the bars of a Riemann sum rise under
   it and melt into the integral, and then Sign up and Log in appear. From then on it is a small simulation: drag the
   point and the slope and the area up to it change. Plain WebGL, no library. Leaving the page, the
   graph settles next to the home page heading, where it can be turned by dragging. Without WebGL the buttons are
   simply there from the start. */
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

/* ---------- the graph: a curve, its tangent line, and the area under it from A to B ---------- */
const A = -2.7, B = 3.1, BARS = 20, DEEP = .5; // DEEP: half the thickness of the area
const f = x => 1.4 + .98 * Math.sin(.95 * x + .5) + .36 * Math.sin(2.1 * x - .4), slope = x => .931 * Math.cos(.95 * x + .5) + .756 * Math.cos(2.1 * x - .4);
const sum = x => 1.4 * x - .98 / .95 * Math.cos(.95 * x + .5) - .36 / 2.1 * Math.cos(2.1 * x - .4), area = x => sum(x) - sum(A);
const RED = [.98, .36, .28], GOLD = [.95, .78, .42], CREAM = [.97, .94, .87], BLUE = [.26, .36, .74];
const cloud = fill => { const v = []; fill((p, n, c) => v.push(...p, ...(n || [0, 0, 0]), ...c)); return v; };
const row = (put, a, b, n, c) => { for (let i = 0; i <= n; i++) put(mix3(a, b, i / n), null, c); };
const tube = (put, a, b, r, n, c, at = () => [0, 0]) => { for (let i = 0; i < n; i++) { const x = mix(a, b, Math.random()), t = Math.random() * TAU, [y, z] = at(x); put([x, y + r * Math.cos(t), z + r * Math.sin(t)], null, c); } };
const SHAPES = {
  floor: cloud(put => {
    for (let z = -2; z <= 2.01; z += .5) row(put, [-4.5, 0, z], [4.5, 0, z], z ? 72 : 180, z ? BLUE : [.62, .68, .9]);
    for (let x = -4.5; x <= 4.51; x += .5) row(put, [x, 0, -2], [x, 0, 2], 32, BLUE); }),
  curve: cloud(put => tube(put, -3.15, 4.2, .04, 3600, CREAM, x => [f(x), 0])),
  // the area: y is how far up its bar a dot is; the normal carries the bar's height, the curve's height, and the bar's middle
  area: cloud(put => { const N = 116, U = 26;
    for (let i = 0; i < N; i++) { const x = mix(A, B, (i + .5) / N), m = A + (Math.floor((i + .5) / N * BARS) + .5) * (B - A) / BARS, n = [f(m), f(x), m];
      for (let k = 0; k <= U; k++) [-DEEP, DEEP].forEach(z => put([x, k / U, z], n, GOLD)); for (let k = 1; k < 12; k++) put([x, 1, mix(-DEEP, DEEP, k / 12)], n, GOLD); } }),
  edges: cloud(put => { for (let b = 0; b < BARS; b++) { const w = (B - A) / BARS, m = A + (b + .5) * w, n = [f(m), f(m), m]; [-DEEP, DEEP].forEach(z => { [m - w / 2 + .012, m + w / 2 - .012].forEach(x => { for (let k = 0; k <= 44; k++) put([x, k / 44, z], n, CREAM); }); for (let k = 0; k <= 10; k++) put([m - w / 2 + w * k / 10, 1, z], n, CREAM); }); } }),
  rim: cloud(put => { for (let i = 0; i <= 230; i++) { const x = mix(A, B, i / 230), n = [f(x), f(x), x]; [-DEEP, DEEP].forEach(z => put([x, 1, z], n, CREAM)); } [A, B].forEach(x => [-DEEP, DEEP].forEach(z => { for (let k = 0; k <= 40; k++) put([x, k / 40, z], [f(x), f(x), x], CREAM); })); }),
  line: cloud(put => tube(put, -1.9, 1.9, .03, 1500, RED)),
  dot: cloud(put => { for (let i = 0; i < 700; i++) { const y = 1 - 2 * (i + .5) / 700, a = i * 2.39996, s = Math.sqrt(1 - y * y), d = [s * Math.cos(a), y, s * Math.sin(a)]; put(d.map(x => x * .125), d, [1, .62, .5]); } }),
  sign: cloud(put => { // the integral sign, standing at the left end
    const H = 2.7, r = .27, path = t => t < .22 ? (a => [-r + r * Math.cos(a), r + r * Math.sin(a)])(mix(-Math.PI * 1.02, 0, t / .22)) : t > .78 ? (a => [.14 + r + r * Math.cos(a), H - r + r * Math.sin(a)])(mix(Math.PI, -.02 * Math.PI, (t - .78) / .22)) : [mix(0, .14, (t - .22) / .56), mix(r, H - r, (t - .22) / .56)];
    for (let i = 0; i < 2600; i++) { const t = Math.random(), p = path(t), q = path(Math.min(1, t + .004)), k = path(Math.max(0, t - .004)), l = Math.hypot(q[0] - k[0], q[1] - k[1]) || 1, w = (.035 + .06 * Math.sin(Math.PI * t)) * (Math.random() * 2 - 1); put([-3.85 + p[0] - (q[1] - k[1]) / l * w, .12 + p[1] + (q[0] - k[0]) / l * w, (Math.random() * 2 - 1) * .1], null, CREAM); } }),
};

/* ---------- shaders ---------- */
const VERT = `precision highp float;attribute vec3 aP,aN,aC;uniform mat4 uV,uO;uniform vec4 uFit;uniform float uF,uIn,uPx,uNear,uArea,uTo,uSoft,uGlow;varying vec3 vC;varying float vA;
  float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.71)))*43758.54);}
  void main(){vec3 p=aP;vC=aC*uGlow;float up=1.;
  if(uArea>.5){float k=clamp((uTo-mix(aN.z,aP.x,uSoft))/mix(.6,.02,uSoft),0.,1.);up=step(.001,k);p.y=aP.y*mix(aN.x,aN.y,uSoft)*(k+.2*sin(k*3.1416));vC*=mix(vec3(.34,.42,.95),vec3(1.),aP.y);}  // bars rise as the point comes near, then melt into the area
  float r=h(aP),q=h(aP.zxy),k=clamp(uIn*1.7-r*.7,0.,1.);k=k*k*(3.-2.*k);
  float a=r*6.283+(1.-k)*2.,b=q*2.-1.;vec3 far=vec3(cos(a)*sqrt(1.-b*b),b,sin(a)*sqrt(1.-b*b))*(5.+3.*q); // where the dots fly in from
  vec4 w=uO*vec4(p,1.);w.xyz=mix(far,w.xyz,k);vec4 e=uV*w;float d=-e.z;
  gl_Position=d<.1?vec4(2.,2.,2.,1.):vec4(e.x*uF*uFit.x+uFit.z*d,e.y*uF*uFit.y+uFit.w*d,0.,d); // uFit places the picture on the screen: scale x, y and middle x, y
  float s=uArea>.5||length(aN)<.1?1.:smoothstep(-.2,.3,dot(mat3(uV)*aN,-normalize(e.xyz)));
  gl_PointSize=uPx*(.75+.6*q)*mix(1.,clamp(6./max(d,.2),.6,4.),uNear);vA=mix(.35,1.,k)*(.5+.5*r)*up*s;}`;
const FRAG = "precision highp float;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=(1.-smoothstep(.28,.5,d))*vA;gl_FragColor=vec4(vC*a,a);}";
let prog; const G = {}, U = {};
if (gl) try {
  prog = gl.createProgram();
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([t, s]) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(prog, x); });
  ["aP", "aN", "aC"].forEach((n, k) => gl.bindAttribLocation(prog, k, n));
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog); ["uV", "uO", "uFit", "uF", "uIn", "uPx", "uNear", "uArea", "uTo", "uSoft", "uGlow"].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
  for (const k in SHAPES) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SHAPES[k]), gl.STATIC_DRAW); G[k] = { b, n: SHAPES[k].length / 9 }; }
  [0, 1, 2].forEach(a => gl.enableVertexAttribArray(a));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0); // the dots add up like light
} catch (e) { console.warn(e); gl = null; }

/* ---------- one picture ---------- */
const REST = { yaw: -.42, pitch: .2, f: 2.75 }, MID = [0, 1.15, 0];
const S = { x: A, t: -Math.PI / 2, to: -9, soft: 0, ...REST, fit: [1, 1, 0, 0], ride: 0, into: 1 }; // x: the point; to: how far the bars have risen; soft: bars (0) or the true area (1); ride: 1 next to the point, 0 looking from outside; into: the dots flying in
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
let grab = false, wait = 0; // grab: the point is being dragged; wait: seconds until it moves on by itself
const moveTo = x => { S.x = clamp(x, A, B); S.soft = 1; S.to = S.x; };
const glide = dt => { if (grab) return; if (wait > 0) { wait -= dt; if (wait <= 0) S.t = Math.asin(clamp((S.x - A) / (B - A) * 2 - 1, -1, 1)); return; } S.t += dt * .45; moveTo(mix(A, B, .5 + .5 * Math.sin(S.t))); }; // back and forth along the curve
function view(eye, to, upv){ const z = unit(sub(eye, to)), x = unit(cross(upv, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]; }
function render(){
  if (!gl) return;
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
  const D = 13.5, c = Math.cos(S.pitch), P = [S.x, f(S.x), 0], T = unit([1, slope(S.x), 0]), N = [-T[1], T[0], 0], k = S.ride;
  let eye = add(MID, [D * c * Math.sin(S.yaw), D * Math.sin(S.pitch), D * c * Math.cos(S.yaw)]), to = MID;
  if (k > 0) { eye = mix3(eye, add(add(P, T, -1.35), [0, .75, 2.3]), k); to = mix3(to, add(add(P, T, 1.3), [0, -.15, -.1]), k); }
  const V = S.V = view(eye, to, [0, 1, 0]), px = d * clamp(w * S.fit[0] / d / 300, 1, 2.6);
  gl.uniformMatrix4fv(U.uV, false, V); gl.uniform4fv(U.uFit, S.fit); gl.uniform1f(U.uF, S.f); gl.uniform1f(U.uIn, S.into); gl.uniform1f(U.uNear, k); gl.uniform1f(U.uTo, S.to); gl.uniform1f(U.uSoft, S.soft);
  const draw = (g, { O = ID, size = 1, glow = 1, area = 0 } = {}) => { gl.bindBuffer(gl.ARRAY_BUFFER, g.b); [0, 1, 2].forEach(a => gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, a * 12)); gl.uniformMatrix4fv(U.uO, false, O); gl.uniform1f(U.uPx, px * size); gl.uniform1f(U.uGlow, glow); gl.uniform1f(U.uArea, area); gl.drawArrays(gl.POINTS, 0, g.n); };
  const M = [...T, 0, ...N, 0, 0, 0, 1, 0, ...P, 1];
  draw(G.floor, { size: .9 });
  if (S.to > A - 1) { draw(G.area, { area: 1, glow: .92, size: mix(1.2, 1, k) }); if (S.soft < 1) draw(G.edges, { area: 1, glow: .8 * (1 - S.soft) }); if (S.soft > 0) draw(G.rim, { area: 1, glow: .8 * S.soft }); }
  draw(G.sign); draw(G.curve); draw(G.line, { O: M, size: 1.15 }); draw(G.dot, { O: M, size: 1.1 });
  label();
}
function onScreen(p){ // where a point of the graph is inside the canvas
  const V = S.V, v = [0, 1, 2].map(i => V[i] * p[0] + V[i + 4] * p[1] + V[i + 8] * p[2] + V[i + 12]);
  return [(v[0] * S.f * S.fit[0] / -v[2] + S.fit[2] + 1) / 2 * cv.clientWidth, (1 - v[1] * S.f * S.fit[1] / -v[2] - S.fit[3]) / 2 * cv.clientHeight];
}
/* the numbers above the graph */
const nums = document.createElement("div"); nums.className = "sim-n"; nums.setAttribute("aria-hidden", "true"); nums.innerHTML = "<p><span></span><b></b></p><p><span></span><b></b></p><small></small>";
const WORDS = { en: ["slope", "area", "Drag the point"], mn: ["налалт", "талбай", "Цэгийг чирээрэй"] };
let dragged = false;
function label(){
  const show = stage === "home" || stage === "front" && (on || ride); nums.classList.toggle("on", show); if (!show) return;
  const w = WORDS[root.lang === "mn" ? "mn" : "en"], [p, q, t] = nums.children, k = S.ride, W = cv.clientWidth, top = onScreen([.1, 3, 0]), fix = v => v.toFixed(2).replace("-", "−").replace("−0.00", "0.00");
  p.firstChild.textContent = w[0]; p.lastChild.textContent = fix(slope(S.x)); q.firstChild.textContent = w[1]; q.lastChild.textContent = fix(area(S.x)); t.textContent = w[2]; t.style.opacity = dragged || ride ? 0 : 1;
  const x = mix(top[0], W / 2, k) - nums.offsetWidth / 2, y = mix(top[1] - nums.offsetHeight, cv.clientHeight * .08, k);
  nums.style.transform = `translate(${clamp(x, 4, W - nums.offsetWidth - 4).toFixed(1)}px,${Math.max(4, y).toFixed(1)}px)`;
}
/* dragging the point: it goes to the place on the curve nearest the finger */
const near = e => { const q = cv.getBoundingClientRect(), [x, y] = onScreen([S.x, f(S.x), 0]); return Math.hypot(e.clientX - q.left - x, e.clientY - q.top - y) < (e.pointerType === "touch" ? 46 : 30); };
const pull = e => { const q = cv.getBoundingClientRect(); let best = S.x, far = 1e9; for (let i = 0; i <= 200; i++) { const x = mix(A, B, i / 200), p = onScreen([x, f(x), 0]), d = Math.hypot(e.clientX - q.left - p[0], (e.clientY - q.top - p[1]) * .35); if (d < far) { far = d; best = x; } } dragged = true; moveTo(best); render(); };

/* ---------- turning it, and resting on the home page ---------- */
let now0 = 0, vel = 0, held = false, lx = 0, ly = 0, seen = true, last = 0, stage = "home", ride = 0, on = false;
const turnable = () => stage === "home" || stage === "front" && !ride;
cv.tabIndex = 0; cv.setAttribute("role", "img");
cv.addEventListener("pointerdown", e => { if (!turnable()) return; if ((stage === "home" || on) && near(e)) { grab = true; vel = 0; cv.setPointerCapture(e.pointerId); return pull(e); } held = true; lx = e.clientX; ly = e.clientY; vel = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (grab) return pull(e); if (!held) { if (gl && S.V && e.pointerType === "mouse") cv.style.cursor = (stage === "home" || on) && near(e) ? "ew-resize" : ""; return; } const d = (e.clientX - lx) * -.008; S.yaw += d; vel = d * 60; if (e.pointerType === "mouse") S.pitch = clamp(S.pitch + (e.clientY - ly) * .006, .1, 1.3); lx = e.clientX; ly = e.clientY; if (calm) render(); });
["pointerup", "pointercancel"].forEach(n => cv.addEventListener(n, () => { held = false; if (grab) { grab = false; wait = 3; } }));
cv.addEventListener("keydown", e => { const k = { ArrowLeft: .25, ArrowRight: -.25 }[e.key]; if (k && turnable()) { e.preventDefault(); S.yaw += k; render(); } });
new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen && stage === "home") render(); }).observe(slot);
const name = () => cv.setAttribute("aria-label", root.lang === "mn" ? "Шүргэгч шулуун, муруйн доорх талбайтай 3D график. Чирж эргүүлнэ, цэгийг хөдөлгөж болно." : "A 3D graph: a tangent line slides along a curve with the area under it filled in. Drag it, or use the arrow keys, to turn it. Drag the point to move it.");
name(); new MutationObserver(name).observe(root, { attributes: true, attributeFilter: ["lang"] });
function turn(dt){ if (!held) { S.yaw += vel * dt; vel *= Math.pow(.12, dt); S.pitch += (REST.pitch - S.pitch) * Math.min(1, dt * 2); now0 += dt; S.yaw += .07 * dt * Math.cos(now0 * .3); } }
function rest(){ stage = "home"; moveTo(calm ? B : S.x); if (gl) slot.append(nums); Object.assign(S, { ride: 0, into: 1, f: REST.f, fit: [1, 1, 0, 0] }); if (gl) slot.appendChild(cv); else slot.hidden = true; render(); }

/* ---------- the first page ---------- */
function fitTo(q, x, y){ const W = innerWidth, H = innerHeight; return [q / W, q / H, x / W * 2 - 1, 1 - y / H * 2]; }
function place(){ // size and middle of the picture
  const W = innerWidth, H = innerHeight;
  return W < 760 ? [W * 1.08, W / 2, H * .36] : [Math.min(W * .74, H * 1.32), W * .64, H * .44];
}
const press = document.getElementById("frRide"); let t0 = 0, leave = 0, big = null;
function start(){ stage = "front"; front.prepend(cv); cv.after(nums); document.getElementById("app").inert = true; S.into = calm ? 1 : 0; if (!gl) aboard(); }
function aboard(){ ride = 0; S.ride = 0; S.t = Math.PI / 2; moveTo(B); on = true; front.classList.remove("riding"); front.classList.add("aboard"); if (front.contains(document.activeElement) || document.activeElement === document.body) document.getElementById("frUp").focus({ preventScroll: true }); }
const RIDE = 5; // seconds: up to the point, along the curve, back out
function board(){ if (stage !== "front" || on || ride) return; if (calm) return aboard(); ride = performance.now(); front.classList.add("riding"); held = false; vel = 0; }
function frontFrame(now, dt){
  if (!t0) t0 = now;
  const age = (now - t0) / 1000, spot = place();
  S.into = calm ? 1 : clamp(age / 2.4);
  if (ride) {
    const p = (now - ride) / 1000, k = S.ride = Math.min(ease(p / 1.1), ease((RIDE - p) / 1.1)), W = innerWidth, H = innerHeight;
    S.f = mix(REST.f, 1.25, k); S.x = mix(A, B, ease((p - .6) / (RIDE - 1.5))); S.to = p < .5 ? -9 : S.x + 1.9 * ease((p - .5) / .8) - .3 - 1.6 * ease((p - RIDE + 1.6) / 1); S.soft = ease((p - RIDE + 1.5) / 1.3);
    S.fit = fitTo(mix(spot[0], Math.max(W, H) * 1.04, k), mix(spot[1], W / 2, k), mix(spot[2], H * .55, k));
    if (p >= RIDE) { S.f = REST.f; aboard(); }
  } else { S.fit = fitTo(...spot); if (!calm) { turn(dt); if (on) glide(dt); } }
  render();
  if (!on && !ride && gl) { // the button sits on the point
    const [x, y] = onScreen([S.x, f(S.x), 0]);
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
  if (on) glide(dt); Object.assign(S, { into: 1, ride: big.ride * (1 - p), f: mix(big.f, REST.f, p), pitch: mix(big.pitch, REST.pitch, p) });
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
  if (stage === "front") frontFrame(now, dt); else if (seen) { turn(dt); glide(dt); render(); }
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
