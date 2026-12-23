/* The opening: a curve on graph paper spins around its axis and becomes a ger.
   Plain WebGL, no library. After it plays, the same ger sits on the home page and can be turned by dragging.
   Without WebGL the page simply shows no ger. */
(() => {
const slot = document.getElementById("ger3d"), root = document.documentElement;
const end = () => { root.classList.remove("opening"); window.pcOpened = true; dispatchEvent(new Event("pc-opened")); };
if (!slot) return end();
const cv = document.createElement("canvas"), gl = cv.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
if (!gl) { slot.hidden = true; return end(); }
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = p => { p = clamp(p); return p * p * (3 - 2 * p); };

/* ---------- the curve: radius r at height y, one list per material ---------- */
const PARTS = [
  { m: 0, pts: [[1.0, 0], [1.022, .2], [1.03, .4], [1.02, .62]] },                       // felt wall
  { m: 1, pts: [[1.06, .6], [1.055, .632], [.9, .74], [.62, .9], [.36, 1.02], [.25, 1.055]] }, // felt roof
  { m: 2, pts: [[.25, 1.04], [.25, 1.1], [.17, 1.13], [0, 1.15]] }                        // crown ring
];
const N = 128, TAU = Math.PI * 2, v = [], idx = [];
PARTS.forEach(({ m, pts }) => {
  const nrm = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); return [dy / l, -dx / l]; });
  const base = v.length / 6;
  for (let j = 0; j <= N; j++) pts.forEach((p, i) => v.push(p[0], p[1], j / N * TAU, nrm[i][0], nrm[i][1], m));
  for (let j = 0; j < N; j++) for (let i = 0; i < pts.length - 1; i++) { const a = base + j * pts.length + i, b = a + pts.length; idx.push(a, a + 1, b, b, a + 1, b + 1); }
});
const LINE = PARTS.flatMap(p => p.pts), lens = [0];
for (let i = 1; i < LINE.length; i++) lens.push(lens[i - 1] + Math.hypot(LINE[i][0] - LINE[i - 1][0], LINE[i][1] - LINE[i - 1][1]));

/* ---------- shaders ---------- */
const HEAD = "precision highp float;uniform mat4 uM;uniform float uSweep,uTrim,uFlat;";
const CAM = "vec4 cam(vec3 p){return uM*vec4(p,1.);}";
function prog(vs, fs){
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, HEAD + s); gl.compileShader(o); gl.attachShader(p, o); });
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}
let body, flat;
try {
body = prog(CAM + `attribute vec3 aP;attribute vec3 aN;uniform float uHull,uSpin;varying vec3 vN;varying vec3 vP;varying float vM;
  void main(){float r=aP.x+aN.x*uHull,y=aP.y+aN.y*uHull;vP=vec3(aP.x,aP.y,aP.z);vM=aN.z;float a=aP.z+uSpin;
  vN=vec3(aN.x*cos(a),aN.y,aN.x*sin(a));gl_Position=cam(vec3(r*cos(a),y,r*sin(a)));}`,
`uniform float uInk;varying vec3 vN;varying vec3 vP;varying float vM;
  float line(float d,float w){return 1.-smoothstep(w,w+.007,abs(d));}
  void main(){float th=vP.z,y=vP.y;if(th>uSweep)discard;
  if(uInk>.5){gl_FragColor=vec4(.045,.075,.13,1.);return;}
  vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
  vec3 ink=vec3(.086,.137,.227),red=vec3(.70,.22,.18),gold=vec3(.886,.773,.549),felt=vec3(.985,.955,.89),c=felt;
  float t=uTrim;
  if(vM<.5){
    c=mix(c,vec3(.63,.47,.30),t*max(line(y-.2,.011),line(y-.43,.011)));
    float d=th-1.571;                                   // the door faces the reader
    if(abs(d)<.27&&y<.53*t){c=red;
      if(abs(d)<.205&&y<.47){c=vec3(.80,.36,.20);
        if(abs(d)>.018&&abs(d)<.175&&y>.06&&y<.42)c=(y>.25&&y<.262)?red:gold;
        if(abs(abs(d)-.097)<.035&&abs(y-.34)<.035)c=ink;if(abs(abs(d)-.097)<.035&&abs(y-.15)<.045)c=red;}}
  }else if(vM<1.5){
    float s=abs(fract(th/TAU*8.+.5)-.5)/8.*TAU*vP.x;
    c=mix(c,vec3(.63,.47,.30),t*line(s,.008)*step(y,1.05));
    if(y>.632&&y<.705&&t>.0){float z=abs(fract(th/TAU*44.)-.5)*2.;c=mix(c,(y-.638)/.06>z?vec3(.17,.33,.52):gold,t);}
    c=mix(c,ink,t*max(line(y-.632,.003),line(y-.705,.003)));
  }else{c=mix(c,red,t);float s=abs(fract(th/TAU*8.)-.5);if(vP.x<.17)c=mix(c,ink,t*step(s,.34));}
  float l=dot(n,normalize(vec3(-.55,.62,.72)));
  float shade=l>.5?1.:l>.12?.86:.66;                    // three flat tones, like marker on paper
  if(l<=.12){float h=fract((gl_FragCoord.x+gl_FragCoord.y)/9.);shade=h<.28?.5:.66;}
  if(!gl_FrontFacing)shade*=.62;
  gl_FragColor=vec4(c*shade,1.);}`.replace(/TAU/g, "6.2831853"));
flat = prog(CAM + "attribute vec3 aP;attribute vec2 aN;varying vec2 vU;void main(){vU=aN;gl_Position=cam(aP);}",
`uniform vec4 uC;varying vec2 vU;void main(){
  if(uFlat<.5){gl_FragColor=vec4(uC.rgb*uC.a,uC.a);return;}
  if(uFlat<1.5){vec2 g=abs(fract(vU*5.)-.5);float k=smoothstep(.47,.49,max(g.x,g.y));float a=uC.a;vec3 c=mix(vec3(.975,.945,.875),vec3(.80,.80,.80),k);gl_FragColor=vec4(c*a,a);return;}
  float a=(1.-smoothstep(.75,1.,length(vU)))*uC.a;gl_FragColor=vec4(0.,0.,0.,a);}`);
} catch (e) { slot.hidden = true; return end(); }
const U = (p, n) => gl.getUniformLocation(p, n);
const vb = gl.createBuffer(), ib = gl.createBuffer(), fb = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);

/* ---------- state and drawing ---------- */
const S = { draw: 1, sweep: 1, trim: 1, paper: 0, tilt: .3, spin: 0, line: 0 };
function matrix(){ // tilt around x, then a gentle perspective
  const c = Math.cos(S.tilt), s = Math.sin(S.tilt), f = 3.75, d = 5.2, oy = -.52, n = 1, far = 12, A = -(far + n) / (far - n), B = -2 * far * n / (far - n);
  // view: y' = c(y+oy) - s z ; z' = s(y+oy) + c z - d
  return [f, 0, 0, 0, 0, f * c, A * s, -s, 0, -f * s, A * c, -c, 0, f * c * oy, A * (s * oy - d) + B, -(s * oy - d)];
}
function shape(data, mode, col){
  gl.useProgram(flat); gl.bindBuffer(gl.ARRAY_BUFFER, fb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
  const p = gl.getAttribLocation(flat, "aP"), n = gl.getAttribLocation(flat, "aN");
  gl.enableVertexAttribArray(p); gl.enableVertexAttribArray(n); gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(n, 2, gl.FLOAT, false, 20, 12);
  gl.uniformMatrix4fv(U(flat, "uM"), false, matrix()); gl.uniform1f(U(flat, "uFlat"), mode); gl.uniform4fv(U(flat, "uC"), col);
  gl.drawArrays(gl.TRIANGLES, 0, data.length / 5);
}
const quad = (a, b, c, d) => [...a, ...b, ...c, ...a, ...c, ...d];
function ribbon(pts, ang, w){ // the drawn curve as a thin cross, so it never disappears edge-on
  const out = [], C = Math.cos(ang), Z = Math.sin(ang), P = (r, y, o) => [r * C - o * Z, y, r * Z + o * C, 0, 0];
  for (let i = 1; i < pts.length; i++) {
    const [r0, y0] = pts[i - 1], [r1, y1] = pts[i], l = Math.hypot(r1 - r0, y1 - y0) || 1, nx = (y1 - y0) / l * w, ny = -(r1 - r0) / l * w;
    out.push(...quad(P(r0 - nx, y0 - ny, 0), P(r0 + nx, y0 + ny, 0), P(r1 + nx, y1 + ny, 0), P(r1 - nx, y1 - ny, 0)), ...quad(P(r0, y0, -w), P(r0, y0, w), P(r1, y1, w), P(r1, y1, -w)));
  }
  return out;
}
function drawnPart(p){
  const L = lens[lens.length - 1] * p, o = [LINE[0]];
  for (let i = 1; i < LINE.length; i++) { if (lens[i] <= L) { o.push(LINE[i]); continue; } const k = (L - lens[i - 1]) / (lens[i] - lens[i - 1] || 1); o.push([LINE[i - 1][0] + (LINE[i][0] - LINE[i - 1][0]) * k, LINE[i - 1][1] + (LINE[i][1] - LINE[i - 1][1]) * k]); break; }
  return o;
}
function render(){
  const px = Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 2)); if (!px) return;
  if (cv.width !== px) { cv.width = cv.height = px; }
  gl.viewport(0, 0, px, px); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);
  const G = (x, y) => [x, y, -.02, x, y];
  if (S.paper > .01) { shape(quad(G(-1.3, -.2), G(1.3, -.2), G(1.3, 1.4), G(-1.3, 1.4)), 1, [1, 1, 1, S.paper]); }
  if (S.trim > .01) { const q = (x, z) => [x * 1.5, -.01, z * 1.5, x, z]; shape(quad(q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)), 2, [0, 0, 0, .38 * S.trim]); }
  gl.enable(gl.DEPTH_TEST);
  if (S.sweep > .001) {
    gl.useProgram(body); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    const p = gl.getAttribLocation(body, "aP"), n = gl.getAttribLocation(body, "aN");
    gl.enableVertexAttribArray(p); gl.enableVertexAttribArray(n); gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(n, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(U(body, "uM"), false, matrix()); gl.uniform1f(U(body, "uSweep"), S.sweep * TAU + .001); gl.uniform1f(U(body, "uTrim"), S.trim); gl.uniform1f(U(body, "uSpin"), S.spin);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.uniform1f(U(body, "uInk"), 0); gl.uniform1f(U(body, "uHull"), 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    if (S.sweep > .999) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.uniform1f(U(body, "uInk"), 1); gl.uniform1f(U(body, "uHull"), .018); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE); }
  }
  if (S.line > .01) {
    const c = [.70, .22, .18, S.line], ax = [];
    for (let y = -.12; y < 1.36; y += .12) ax.push(...ribbon([[0, y], [0, y + .065]], 0, .007));
    if (S.paper > .01) gl.disable(gl.DEPTH_TEST);
    shape(ax, 0, [.35, .35, .38, S.line * .8]);
    if (S.draw > .01) shape(ribbon(drawnPart(S.draw), S.spin + S.sweep * TAU, .02), 0, c);
  }
}

/* ---------- resting on the page: slow turn, drag to spin ---------- */
let vel = 0, held = false, lx = 0, ly = 0, seen = true, last = 0, playing = false, phase = 0;
function loop(now){
  requestAnimationFrame(loop);
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (playing || !seen || document.hidden || calm && !held && !vel) return;
  if (!held) { S.spin += vel * dt; vel *= Math.pow(.12, dt); if (Math.abs(vel) < .05) vel = 0; if (!calm) S.spin += .22 * dt; S.tilt += (.3 - S.tilt) * Math.min(1, dt * 2); }
  render();
}
cv.tabIndex = 0; cv.setAttribute("role", "img");
cv.addEventListener("pointerdown", e => { if (playing) return; held = true; lx = e.clientX; ly = e.clientY; vel = 0; cv.setPointerCapture(e.pointerId); });
cv.addEventListener("pointermove", e => { if (!held) return; const d = (e.clientX - lx) * -.011; S.spin += d; vel = d * 60; if (e.pointerType === "mouse") S.tilt = clamp(S.tilt + (e.clientY - ly) * .006, .02, 1.2); lx = e.clientX; ly = e.clientY; if (calm) render(); });
["pointerup", "pointercancel"].forEach(n => cv.addEventListener(n, () => { held = false; }));
cv.addEventListener("keydown", e => { const k = { ArrowLeft: .25, ArrowRight: -.25 }[e.key]; if (k) { e.preventDefault(); S.spin += k; render(); } });
new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen && !playing) render(); }).observe(slot);
addEventListener("resize", () => { if (!playing) render(); });
const label = () => cv.setAttribute("aria-label", document.documentElement.lang === "mn" ? "Эргүүлж болдог 3D гэр" : "A 3D ger. Drag it, or use the arrow keys, to turn it.");
label(); new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ["lang"] });

function rest(){ playing = false; slot.appendChild(cv); cv.style.cssText = ""; last = performance.now(); render(); }

/* ---------- the opening ---------- */
const ov = document.getElementById("opening");
if (!root.classList.contains("opening") || calm || !ov) { rest(); requestAnimationFrame(loop); end(); return; }
playing = true;
let mn = false; try { mn = localStorage.getItem("tangent-lang") === "mn"; } catch (e) {}
const WORDS = mn ? ["Нэг муруй зур.", "Тэнхлэгээр нь эргүүл.", "Гэр боллоо."] : ["Draw a curve.", "Spin it around.", "Now it’s a ger."];
const say = document.createElement("p"), skip = document.createElement("button");
skip.type = "button"; skip.textContent = mn ? "Алгасах" : "Skip";
ov.append(cv, say, skip);
Object.assign(S, { draw: 0, sweep: 0, trim: 0, paper: 1, tilt: 0, spin: 0, line: 1 });
let t0 = 0, word = -1, skipAt = 0;
ov.onclick = () => { skipAt = skipAt || performance.now(); };
const put = i => { if (i !== word) { word = i; say.textContent = WORDS[i]; } };
const FLY = .7; let from = null;
function play(now){
  if (!t0) t0 = now;
  const T = (now - t0) / 1000;
  if (!skipAt) {
    S.draw = ease(T / .85);
    const sw = ease((T - .95) / 1.45);
    S.sweep = sw; S.tilt = .3 * ease((T - .85) / .8); S.paper = 1 - ease((T - .9) / .5);
    S.trim = ease((T - 2.45) / .35); S.line = 1 - S.trim;
    put(T < .95 ? 0 : T < 2.4 ? 1 : 2);
    if (T > 3.45) skipAt = now;
    render();
  } else {
    if (!from) { Object.assign(S, { draw: 1, sweep: 1, trim: 1, paper: 0, line: 0, tilt: .3 }); from = cv.getBoundingClientRect(); say.textContent = ""; skip.remove(); ov.classList.add("out"); root.classList.remove("opening"); }
    const p = ease((now - skipAt) / 1000 / FLY), to = slot.getBoundingClientRect(), k = 1 + (to.width / from.width - 1) * p;
    cv.style.transform = `translate(${(to.left + to.width / 2 - from.left - from.width / 2) * p}px,${(to.top + to.height / 2 - from.top - from.height / 2) * p}px) scale(${k})`;
    render();
    if (p >= 1) { rest(); ov.remove(); end(); requestAnimationFrame(loop); return; }
  }
  requestAnimationFrame(play);
}
requestAnimationFrame(play);
})();
