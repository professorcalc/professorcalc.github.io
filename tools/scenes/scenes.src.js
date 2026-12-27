/* Real 3D objects for the cards and lessons. Each scene is built once and has set(p), p from 0 to 1,
   which moves it and returns the numbers to show: [[label, value], ...] */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import GLYPHS from "./glyphs.json";
const { sin, cos, PI, abs, sqrt, max, min, hypot, atan2, round, exp } = Math, V = (x, y, z = 0) => new THREE.Vector3(x, y, z), lerp = (a, b, p) => a + (b - a) * p, clamp = p => max(0, min(1, p)), part = (p, a, b) => clamp((p - a) / (b - a)), soft = p => p * p * (3 - 2 * p);
const n2 = (x, d = 2) => (abs(x) < .5 * 10 ** -d ? 0 : x).toFixed(d).replace("-", "−");
const C = { night: "#0B1236", blue: "#2546E6", red: "#F2492F", gold: "#F0B93A", cream: "#F3ECDD", sky: "#A9C6FF", pine: "#0E5C49" };
/* colours a, b, c for objects on each card colour */
const ON = { [C.blue]: [C.cream, C.red, C.gold], [C.cream]: [C.blue, C.red, C.night], [C.gold]: [C.night, C.red, C.cream], [C.red]: [C.cream, C.night, C.gold], [C.pine]: [C.cream, C.gold, C.red], [C.sky]: [C.blue, C.red, C.night], "#26349A": [C.cream, C.red, C.gold], "#2B3DA8": [C.gold, C.red, C.cream] };
const QUIET = ["#6C87FF", "#D5DEFF", "#2A46D8"];

function kit(pal){
  const root = new THREE.Group(), mats = pal.map((c, i) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .38, metalness: 0, clearcoat: .28, clearcoatRoughness: .3, side: THREE.DoubleSide }));
  const add = (g, m) => { const o = new THREE.Mesh(g, mats[m]); o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  const K = { root, mats, add,
    ball: (r, m) => add(new THREE.SphereGeometry(r, 36, 24), m),
    /* a surface from fn(u, v), updated in place */
    grid(nu, nv, m){
      const g = new THREE.BufferGeometry(), pos = new Float32Array((nu + 1) * (nv + 1) * 3), ix = [];
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
      g.setIndex(ix); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); const o = add(g, m); o.frustumCulled = false;
      o.set = fn => { let k = 0; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = fn(i / nu, j / nv); pos[k++] = q[0]; pos[k++] = q[1]; pos[k++] = q[2] || 0; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); return o; }; return o;
    },
    /* a round tube along fn(u) */
    tube(r, m, seg = 90){
      const S = 14, o = K.grid(seg + 8, S, m), put = o.set, t = V(0, 0), N = V(0, 0), B = V(0, 0), Z = V(0, 0, 1);
      return Object.assign(o, { set(fn){
        const P = []; for (let i = 0; i <= seg; i++) { const q = fn(i / seg); P.push(V(q[0], q[1], q[2] || 0)); }
        const F = P.map((p, i) => { t.subVectors(P[min(seg, i + 1)], P[max(0, i - 1)]); if (t.lengthSq() < 1e-12) t.set(1, 0, 0); t.normalize(); N.crossVectors(Z, t); if (N.lengthSq() < 1e-6) N.set(1, 0, 0); N.normalize(); B.crossVectors(t, N); return { p, t: t.clone(), n: N.clone(), b: B.clone() }; });
        return put((u, v) => { const i = round(u * (seg + 8)), e = i < 4 ? i / 4 - 1 : i > seg + 4 ? (i - seg - 4) / 4 : 0, f = F[max(0, min(seg, i - 4))], R = r * sqrt(max(0, 1 - e * e)), a = v * 2 * PI, x = cos(a) * R, y = sin(a) * R; return [f.p.x + f.t.x * e * r + f.n.x * x + f.b.x * y, f.p.y + f.t.y * e * r + f.n.y * x + f.b.y * y, f.p.z + f.t.z * e * r + f.n.z * x + f.b.z * y]; });
      } });
    },
    rod(r, m){ const o = K.tube(r, m, 1); return Object.assign(o, { from(a, b){ o.set(u => u < .5 ? a : b); return o; } }); },
    /* the solid block under a curve */
    slab(d, m, n = 70){
      const F = [K.grid(n, 1, m), K.grid(n, 1, m), K.grid(n, 1, m), K.grid(1, 1, m), K.grid(1, 1, m)];
      return { parts: F, set(top, z = 0, bot = () => 0){ const h = d / 2, y = u => top(u), q = (u, a, zz) => { const t = y(u), b = bot(u); return [t[0], lerp(b.length ? b[1] : b, t[1], a), z + zz]; };
        F[0].set((u, v) => q(u, 1, lerp(-h, h, v))); F[1].set((u, v) => q(u, v, h)); F[2].set((u, v) => q(u, v, -h)); F[3].set((u, v) => q(0, u, lerp(-h, h, v))); F[4].set((u, v) => q(1, u, lerp(-h, h, v))); } };
    },
    /* a box with soft edges that keeps them at any size */
    box(m, r = .05){
      const g = new RoundedBoxGeometry(1, 1, 1, 3, .2), p = g.attributes.position, s = [], f = []; for (let i = 0; i < p.array.length; i++) { const x = p.array[i]; s.push(x < 0 ? -1 : 1); f.push((x - (x < 0 ? -1 : 1) * .3) / .2); }
      const o = add(g, m); o.frustumCulled = false;
      o.set = (x0, y0, w, h, d, z = 0) => { const D = [max(w, .001), max(h, .001), max(d, .001)], R = min(r, D[0] / 2, D[1] / 2, D[2] / 2); for (let i = 0; i < p.array.length; i++) p.array[i] = s[i] * (D[i % 3] / 2 - R) + f[i] * R; p.needsUpdate = true; o.position.set(x0 + w / 2, y0 + h / 2, z); o.visible = w > .002 && h > .002; return o; }; return o;
    },
    extrude(shape, d, m, bevel = .03){ const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 14 }); g.translate(0, 0, -d / 2); return add(g, m); },
    gear(n, r, t, m, hole){
      const s = new THREE.Shape(), R = [[-.30, r - t], [-.17, r + t], [.17, r + t], [.30, r - t]]; for (let i = 0; i < n; i++) R.forEach(([a, q], k) => { const w = (i + a) / n * 2 * PI; s[i || k ? "lineTo" : "moveTo"](q * cos(w), q * sin(w)); }); s.closePath();
      const h = new THREE.Path(); h.absarc(0, 0, hole, 0, 2 * PI, true); s.holes.push(h); return K.extrude(s, .34, m, .035);
    },
    glyph(ch, size, m, d = .26){
      const [path, em] = GLYPHS[ch], data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`), sh = data.paths.flatMap(p => SVGLoader.createShapes(p)), k = size / em, g = new THREE.ExtrudeGeometry(sh, { depth: d / k, bevelEnabled: true, bevelSize: .014 / k, bevelThickness: .03 / k, bevelSegments: 3, curveSegments: 10 });
      g.scale(k, k, k); g.center(); return add(g, m);
    },
    ring(R, r, m){ return add(new THREE.TorusGeometry(R, r, 18, 90), m); } };
  return K;
}
/* a tangent stick of half length L through (x, y) with slope m */
const stick = (rod, x, y, m, L, z = 0) => { const k = L / hypot(1, m); rod.from([x - k, y - m * k, z], [x + k, y + m * k, z]); };
const tau = 2 * PI, deg = a => round(a * 180 / PI) + "°";

const S = {
 limits: [
  K => { const f = x => 1 + .75 * x * 1 - .05 * (x - 2) ** 2, X = x => (x - 2) * 1.15, Y = x => f(x) * .62 + .15, a = K.tube(.11, 0), b = K.tube(.11, 0), r = K.ring(.2, .06, 2), p1 = K.ball(.21, 1), p2 = K.ball(.21, 1), post = K.rod(.03, 2);
    a.set(u => { const x = lerp(.1, 1.8, u); return [X(x), Y(x)]; }); b.set(u => { const x = lerp(2.2, 3.9, u); return [X(x), Y(x)]; }); r.position.set(0, Y(2), 0); post.from([0, .02, 0], [0, Y(2) - .26, 0]);
    return p => { const d = lerp(1.7, .02, soft(p)); p1.position.set(X(2 - d) , Y(2 - d) + .3, 0); p2.position.set(X(2 + d), Y(2 + d) + .3, 0); const h = x => 3 + (f(x) - f(2)) * 1.6; return [["left side", n2(h(2 - d))], ["right side", n2(h(2 + d))]]; }; },
  K => { const B = [], put = (s, m, gm) => { const g = new THREE.Group(), b = K.box(m, .09); b.set(-.95, -.42, 1.9, .84, .5); g.add(b); [...s].forEach((ch, i) => { const t = K.glyph(ch, .72, gm, .12); t.position.set((i - 1) * .52, 0, .28); g.add(t); }); K.root.add(g); B.push(g); return g; };
    const l = put("x+3", 0, 2), t = put("x−3", 1, 0), b = put("x−3", 1, 0), bar = K.box(2, .04);
    return p => { const q = soft(part(p, .15, .7)), s = soft(part(p, .6, 1)); l.position.set(lerp(-1.02, 0, s), lerp(2.15, 1.5, s), 0); l.scale.setScalar(lerp(1, 1.35, s)); t.position.set(1.02 + q * 1.6, 2.15 + q * .5, q * 1.4); b.position.set(q * 2.6, .85 - q * .3, q * 1.4); [t, b].forEach((o, i) => { o.rotation.set(q * 1.2, q * 1.5 * (i ? 1 : -1), q); o.scale.setScalar(max(.001, 1 - soft(part(p, .45, .85)))); }); bar.set(-2 * (1 - s), 1.44, 4 * (1 - s), .1, .4); return [["at x = 3", p < .6 ? "0/0" : "6"]]; }; },
  K => { const f = x => 3 * x / (x + 1), X = x => -2.2 + 4.5 * x / (x + 4), t = K.tube(.1, 0), top = K.box(1, .05), b = K.ball(.22, 2), fl = K.box(0, .03); top.set(-2.3, 2.75, 4.6, .1, 1.1); fl.set(-2.3, 0, 4.6, .05, .3); const Y = x => f(x) * .85 + .1; t.set(u => { const w = u * .97, x = 4 * w / (1 - w); return [X(x), Y(x)]; });
    return p => { const x = 40 * p ** 3; b.position.set(X(x), Y(x) - .0, .0); return [["x", round(x)], ["height", n2(f(x), 3)]]; }; },
  K => { const a = K.slab(.7, 0, 40), b = K.slab(.7, 1, 40), s = K.ball(.2, 2); b.set(u => [u * 2.1 + .02, 2.3]);
    return p => { const k = lerp(.4, 3, soft(p)), Y = x => (x + k) * .575, y0 = u => Y(lerp(-1.0, 1, u)); a.set(u => [lerp(-2.1, -.02, u), max(.03, y0(u))]); const q = part(p, 0, .97); s.position.set(-.3, Y(.72) + .2, 0); return [["k", n2(k)], ["gap", n2(3 - k)]]; }; },
  K => { const hi = K.tube(.1, 0), lo = K.tube(.1, 0), w = K.tube(.065, 1, 260), b = K.ball(.2, 2), Y = y => 1.55 + y * 1.35; const e = x => x * x; hi.set(u => { const x = lerp(-1, 1, u); return [x * 2.1, Y(e(x)) + .12]; }); lo.set(u => { const x = lerp(-1, 1, u); return [x * 2.1, Y(-e(x)) - .12]; }); const g = x => abs(x) < .02 ? 0 : x * x * sin(2.2 / x); w.set(u => { const x = lerp(-1, 1, u); return [x * 2.1, Y(g(x))]; });
    return p => { const x = lerp(1, 0, soft(p)); b.position.set(x * 2.1, Y(g(x)), 0); return [["top curve", n2(x * x)], ["bottom curve", n2(-x * x)]]; }; }
 ],
 derivatives: [
  K => { const X = x => -2 + x * 1.33, Y = y => y * .31 + .1, s = K.slab(.6, 0), l = K.rod(.07, 1), a = K.ball(.21, 1), b = K.ball(.165, 2); s.set(u => [X(3 * u), Y((3 * u) ** 2)]);
    return p => { const h = lerp(1.8, .01, soft(p)), m = 2 + h; stick(l, X(1), Y(1) + .0, m * .31 / 1.33, 1.75, .42); a.position.set(X(1), Y(1), .42); b.position.set(X(1 + h), Y((1 + h) ** 2), .42); return [["gap", n2(h)], ["slope", n2(m)]]; }; },
  K => { const X = x => x * .72, Y = y => y * .3 + .12, t = K.tube(.12, 0), l = K.rod(.075, 1), b = K.ball(.22, 2); t.set(u => { const x = lerp(-3, 3, u); return [X(x), Y(x * x)]; });
    return p => { const x = lerp(-2.4, 2.6, p); stick(l, X(x), Y(x * x), 2 * x * .3 / .72, 1.05, .16); b.position.set(X(x), Y(x * x), .1); return [["x", n2(x, 1)], ["slope 2x", n2(2 * x, 1)]]; }; },
  K => { const m = K.box(0), r = K.box(1), t = K.box(1), c = K.box(2), k = .78; return p => { const d = lerp(1.1, .08, soft(p)), g = .05, x = -1.95, y = .1; m.set(x, y, 3 * k, 2 * k, .7); r.set(x + 3 * k + g, y, d * k, 2 * k, .7); t.set(x, y + 2 * k + g, 3 * k, d * k, .7); c.set(x + 3 * k + g, y + 2 * k + g, d * k, d * k, .7); return [["two strips", n2(5 * d)], ["corner", n2(d * d)]]; }; },
  K => { const R = 1.12, r = R / 3, a = K.gear(24, R, .085, 0, .34), b = K.gear(8, r, .085, 1, .12), h1 = K.box(2, .04), h2 = K.box(2, .03); h1.set(-.07, .5, .14, .42, .5); a.add(h1); h2.set(-.035, .1, .07, .2, .5); b.add(h2); const A = [-.62, 1.32], t = .42; a.position.set(A[0], A[1], 0); b.position.set(A[0] + (R + r) * cos(t), A[1] + (R + r) * sin(t), 0); [a, b].forEach(o => o.position.y += 0);
    return p => { const w = p * tau; a.rotation.z = w; b.rotation.z = PI + t + PI / 8 - (w - t) * 3 + 0; const q = round(p * 100) / 100; return [["big gear", n2(q) + " turns"], ["small gear", n2(3 * q) + " turns"]]; }; },
  K => { const R = 1.3, y0 = 1.5, c = K.ring(R, .11, 0), rr = K.rod(.05, 2), l = K.rod(.075, 1), b = K.ball(.21, 1), o = K.ball(.12, 2); c.position.set(0, y0, 0); o.position.set(0, y0, 0);
    return p => { const a = lerp(2.75, .4, p), x = R * cos(a), y = R * sin(a), m = -x / y; rr.from([0, y0, 0], [x, y0 + y, 0]); stick(l, x, y0 + y, m, 1.15, .16); b.position.set(x, y0 + y, .1); return [["x", n2(5 * cos(a), 1)], ["y", n2(5 * sin(a), 1)], ["slope", n2(m)]]; }; },
  K => { const k = .74, X = x => -1.75 + x * k * 1.2, Y = y => .1 + y * k * 1.2, f = x => .3 * x * x, a = K.tube(.1, 0), b = K.tube(.1, 1), m = K.rod(.03, 2), p1 = K.ball(.18, 0), p2 = K.ball(.18, 1), l1 = K.rod(.05, 2), l2 = K.rod(.05, 2); a.set(u => [X(3.3 * u), Y(f(3.3 * u))]); b.set(u => [X(f(3.3 * u)), Y(3.3 * u)]); m.from([X(0), Y(0), -.2], [X(3.4), Y(3.4), -.2]);
    return p => { const x = lerp(.8, 2.9, p), s = .6 * x; p1.position.set(X(x), Y(f(x)), .06); p2.position.set(X(f(x)), Y(x), .06); stick(l1, X(x), Y(f(x)), s, .62, .16); stick(l2, X(f(x)), Y(x), 1 / s, .62, .16); return [["slope", n2(s)], ["mirrored slope", n2(1 / s)]]; }; },
  K => { const a = K.tube(.1, 1, 120), b = K.tube(.1, 0), o = K.ball(.17, 2), y0 = 1.5; o.position.set(0, y0, .06);
    return p => { const w = lerp(2.2, .06, soft(p)), cl = (x, y) => [x * 2.1 / w, y0 + y / w * .62, 0], lim = 1.45 * w / .62; a.set(u => { const x = lerp(-w, w, u), q = min(1, lim / 3 / w); return cl(x * (w < .8 ? min(1, q * 1.0) : 1), sin(3 * x * (w < .8 ? min(1, q) : 1))); }); b.set(u => { const x = lerp(-w, w, u); return cl(x, x); }); return [["x", n2(w)], ["sin(3x) / x", n2(sin(3 * w) / w)]]; }; }
 ],
 integrals: [
  K => { const f = x => 1.55 + .8 * sin(1.45 * x + .6) + .12 * x, N = 32, B = Array.from({ length: N }, () => K.box(0, .035)), t = K.tube(.085, 1), X = x => -2.1 + x * 1.05, I = (() => { let s = 0; for (let i = 0; i < 400; i++) s += f((i + .5) / 100) / 100; return s; })(); t.set(u => [X(4 * u), f(4 * u) * 1.12 + .1, .3]);
    return p => { const n = round(lerp(4, N, p)); let s = 0; B.forEach((b, i) => { if (i >= n) { b.visible = false; return; } const w = 4 / n, h = f(i * w); s += h * w; b.set(X(i * w) + .012, 0, w * 1.05 - .024, h * 1.12, .62); }); return [["bars", n], ["area", n2(s)], ["exact", n2(I)]]; }; },
  K => { const f = x => 1.5 + .7 * sin(1.7 * x), F = x => 1.5 * x - .7 / 1.7 * (cos(1.7 * x) - 1), X = x => -2.1 + x * 1.05, Y = y => y * 1.15 + .05, s = K.slab(.7, 0), e = K.box(1, .03), t = K.tube(.06, 2); t.set(u => [X(4 * u), Y(f(4 * u)), .36]);
    return p => { const x = lerp(.15, 3.95, p); s.set(u => [X(x * u), Y(f(x * u))]); e.set(X(x), 0, .1, Y(f(x)), .8); return [["area so far", n2(F(x))], ["height", n2(f(x))]]; }; },
  K => { const X = x => x * 1.05, Y = y => y * .5 + .1, L = Array.from({ length: 5 }, (_, i) => K.tube(.055, 0).set(u => { const x = lerp(-1.9, 1.9, u); return [X(x), Y(x * x + i * .75 - 1.0) + .5, -.3]; })), t = K.tube(.11, 1), l = K.rod(.06, 2), b = K.ball(.18, 2); return p => { const c = lerp(-1, 2, p); t.set(u => { const x = lerp(-1.9, 1.9, u); return [X(x), Y(x * x + c) + .5, .1]; }); stick(l, X(1), Y(1 + c) + .5, 2 * .5 / 1.05, .7, .28); b.position.set(X(1), Y(1 + c) + .5, .22); return [["C", n2(c, 1)], ["slope at x = 1", "2.0"]]; }; },
  K => { const N = 14, B = Array.from({ length: N }, (_, i) => K.box(i % 2 ? 1 : 0, .03)), W = 1.2; return p => { const q = soft(p); let x = 0; const T = []; B.forEach((b, i) => { const a = i / N * W, d = W / N, m = a + d / 2, du = (a + d) ** 2 - a * a, w = lerp(d, du, q), h = 2 * m * d * cos(m * m) / w; T.push([x, w, h]); x += w; }); const k = 4.2 / 1.44, x0 = -x * k / 2; B.forEach((b, i) => b.set(x0 + T[i][0] * k + .01, 0, T[i][1] * k - .02, T[i][2] * 1.85, .7)); return [["width in", q < .5 ? "x" : "u = x²"], ["area", n2(sin(1.44))]]; }; },
  K => { const g = u => u ** 1.6, w = 2.7, h = 2.6, a = K.slab(.7, 0), b = K.slab(.7, 1); return p => { const d = soft(p); a.set(u => [-w / 2 - .55 * d + w * u, .08 + h], 0, u => .08 + h * g(u)); b.set(u => [-w / 2 + .5 * d + .06 + w * u, max(.06, h * g(u))], lerp(0, .35, d)); const v = 1 / 2.6; return [["whole box", "1.00"], ["taken away", n2(v * d)], ["left", n2(1 - v * d)]]; }; },
  K => { const s = K.slab(.8, 0, 120), e = K.tube(.06, 1, 120), X = x => -2.1 + (x - 1) * .47, Y = x => 2.7 / x ** 1.35 + .02; e.set(u => { const x = 1 + 9 * u * u; return [X(x), 2.7 / (x * x) + .03, .42]; }); return p => { const b = lerp(1.2, 10, p); s.set(u => { const x = 1 + (b - 1) * u * u; return [X(x), 2.7 / (x * x) + .015]; }); return [["stop at", n2(b, 1)], ["area", n2(1 - 1 / b)]]; }; },
  K => { const X = x => -2 + x * 1.33, k = .9, a = K.slab(.8, 0), b = K.slab(.8, 1); a.set(u => [X(3 * u), k]); return p => { const d = .75 * soft(p); b.set(u => [X(3 * u), k * (1 + 2 / (3 * u + 1)) + d + .02], 0, () => k + d + .02); return [["whole area", n2(3 + 2 * Math.log(4))], ["flat part", "3.00"], ["curved part", n2(2 * Math.log(4))]]; }; }
 ],
 applications: [
  K => { const y0 = .55, R = 1.75, d = K.grid(60, 1, 0), rim = K.tube(.1, 2), nd = K.rod(.075, 1), hub = K.ball(.2, 1); d.set((u, v) => { const a = u * PI; return [v * R * cos(a), y0 + v * R * sin(a), -.12]; }); rim.set(u => [R * cos(u * PI), y0 + R * sin(u * PI), 0]); for (let i = 0; i <= 8; i++) { const a = PI - i / 8 * PI, r = i % 2 ? .14 : .28; K.rod(.032, 2).from([(R - .2) * cos(a), y0 + (R - .2) * sin(a), -.04], [(R - .2 - r) * cos(a), y0 + (R - .2 - r) * sin(a), -.04]); } hub.position.set(0, y0, .06);
    return p => { const t = lerp(0, 4, p), v = 2 * t, a = PI - v / 8 * PI; nd.from([-.25 * cos(a), y0 - .25 * sin(a), .1], [1.3 * cos(a), y0 + 1.3 * sin(a), .1]); return [["time", n2(t, 1) + " s"], ["position t²", n2(t * t, 1) + " m"], ["speed 2t", n2(v, 1) + " m/s"]]; }; },
  K => { const w = K.box(1, .05), f = K.box(1, .05), l = K.box(2, .05), k = .285, x0 = -1.35; w.set(x0 - .3, 0, .3, 3.15, 1.3); f.set(x0, -.0, 3.4, .1, 1.3); l.removeFromParent(); const g = new THREE.Group(); K.root.add(g); [-.24, .24].forEach(z => { const r = K.rod(.055, 0); r.from([0, 0, z], [0, 10 * k, z]); g.add(r); }); for (let i = 1; i < 9; i++) { const r = K.rod(.035, 2); r.from([0, i * 10 * k / 9, -.24], [0, i * 10 * k / 9, .24]); g.add(r); }
    return p => { const x = lerp(1.5, 8.8, p), y = sqrt(100 - x * x); g.position.set(x0 + x * k, .14, 0); g.rotation.z = atan2(x, y); return [["base", n2(x, 1) + " ft"], ["top", n2(y, 1) + " ft"], ["top falls at", n2(x / y) + " ft/s"]]; }; },
  K => { const X = x => -2.1 + (x - 1) * .5, Y = y => (y - 1) * 1.1 + .25, s = K.slab(.6, 0), l = K.rod(.06, 1), a = K.ball(.14, 0), b = K.ball(.19, 1), g = K.rod(.03, 2); s.set(u => { const x = 1 + 8.6 * u; return [X(x), Y(sqrt(x))]; }); l.from([X(1), Y(1.25), .4], [X(9.6), Y(2 + 5.6 / 4), .4]);
    return p => { const x = lerp(9, 4.1, soft(p)); a.position.set(X(x), Y(sqrt(x)), .4); b.position.set(X(x), Y(2 + (x - 4) / 4), .4); g.from([X(x), Y(sqrt(x)), .4], [X(x), Y(2 + (x - 4) / 4), .4]); return [["x", n2(x, 1)], ["line", n2(2 + (x - 4) / 4, 3)], ["real √x", n2(sqrt(x), 3)]]; }; },
  K => { const f = x => x * x * .5, X = x => -1.9 + x * 1.27, Y = y => y * .58 + .15, s = K.slab(.6, 0), c = K.rod(.055, 2), l = K.rod(.075, 1), b = K.ball(.2, 1); s.set(u => [X(3 * u), Y(f(3 * u))]); c.from([X(0), Y(0), .4], [X(3), Y(4.5), .4]);
    return p => { const x = lerp(.1, 1.5, p); stick(l, X(x), Y(f(x)), x * .58 / 1.27, .95, .5); b.position.set(X(x), Y(f(x)), .5); return [["average speed", "1.50"], ["speed now", n2(x)]]; }; },
  K => { const f = x => x ** 3 - 6 * x * x, X = x => (x - 2) * .98, Y = y => (y + 32) * .085 + .1, a = K.grid(50, 8, 0), b = K.grid(50, 8, 1), s = K.ball(.24, 2), w = .75; a.set((u, v) => { const x = lerp(-.25, 2, u); return [X(x), Y(f(x)), lerp(-w, w, v)]; }); b.set((u, v) => { const x = lerp(2, 4.4, u); return [X(x), Y(f(x)), lerp(-w, w, v)]; });
    return p => { const x = lerp(.1, 4.1, p), m = (3 * x * x - 12 * x) * .085 / .98, k = .26 / hypot(1, m); s.position.set(X(x) - m * k, Y(f(x)) + k, 0); return [["x", n2(x, 1)], ["f″ = 6x − 12", n2(6 * x - 12, 1)], ["shape", x < 1.97 ? "frown" : x > 2.03 ? "smile" : "switch"]]; }; },
  K => { const W = Array.from({ length: 4 }, () => K.box(0, .03)), fl = K.box(1, .03), k = .235, t = .12, h = .6; return p => { const x = p < 1 ? lerp(3, 17, p) : 17, z = 20 - x, w = x * k, d = z * k; fl.set(-w / 2, .0, w, .08, d); W[0].set(-w / 2 - t / 2, 0, w + t, h, t, d / 2); W[1].set(-w / 2 - t / 2, 0, w + t, h, t, -d / 2); W[2].set(-w / 2 - t / 2, 0, t, h, d); W[3].set(w / 2 - t / 2, 0, t, h, d); return [["width", n2(x, 1) + " m"], ["area", n2(x * z, 0) + " m²"]]; }; },
  K => { const X = x => -2 + (x + 2) * 1, Y = y => y * .72 + .1; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 7; j++) { const x = -2 + i / 2, y = .15 + j * .55; stick(K.rod(.028, 0), X(x), Y(y), y * .72, .17, -.1); } const t = K.tube(.09, 1), b = K.ball(.2, 1); const f = x => .55 * exp(x); return p => { const x = lerp(-1.95, 1.95, p); t.set(u => { const q = lerp(-2, x, u); return [X(q), Y(f(q)), .1]; }); b.position.set(X(x), Y(f(x)), .1); return [["height y", n2(f(x))], ["slope y′", n2(f(x))]]; }; },
  K => { const r = t => .62 + .38 * sin(t * 4.6 - .35) + .1 * t, s = K.grid(60, 60, 0), pr = K.tube(.06, 1), in0 = K.grid(30, 1, 2), in1 = K.grid(30, 1, 2), ax = K.rod(.03, 2), y0 = 1.5, e0 = K.grid(60, 2, 2), e1 = K.grid(60, 2, 2); ax.from([-2.2, y0, 0], [2.2, y0, 0]);
    return p => { const A = max(.02, p) * tau, P = (t, a, k = 1) => [-1.8 + 3.6 * t, y0 + k * r(t) * 1.25 * cos(a), k * r(t) * 1.25 * sin(a)]; s.set((u, v) => P(u, v * A)); in0.set((u, v) => P(u, 0, v)); in1.set((u, v) => P(u, A, v)); e0.set((u, v) => P(0, u * A, v)); e1.set((u, v) => P(1, u * A, v)); in0.visible = in1.visible = p < .985; pr.set(u => P(u, A)); return [["turned", deg(A)]]; }; },
  K => { const f = x => 1.5 + .75 * sin(1.7 * x), A = (1.5 * 4 + .75 / 1.7 * (1 - cos(6.8))) / 4, X = x => -2 + x, k = 1.12, s = K.slab(1.1, 0), g = K.tube(.05, 1), ends = [K.box(2, .04), K.box(2, .04)], lv = K.rod(.045, 2); g.set(u => [X(4 * u), f(4 * u) * k + .03, .6]); ends[0].set(-2.17, 0, .12, 2.75, 1.25); ends[1].set(2.05, 0, .12, 2.75, 1.25); lv.from([-2.05, A * k, .66], [2.05, A * k, .66]);
    return p => { const q = soft(part(p, .06, .96)), h = x => lerp(f(x), A, q); s.set(u => [X(4 * u), h(4 * u) * k]); let m = 0; for (let i = 0; i <= 80; i++) m = max(m, h(i / 20)); return [["highest point", n2(m)], ["average", n2(A)]]; }; },
  K => { const N = 17, k = .78, R = 2, B = Array.from({ length: N }, (_, i) => K.box(i % 2, .02)), base = K.add(new THREE.CylinderGeometry(R * k + .14, R * k + .14, .07, 72), 2), r = x => sqrt(max(0, R * R - x * x)); base.position.y = .035;
    return p => { const n = max(1, p * N), w = 2 * R / N; let V = 0, side = 0; B.forEach((b, i) => { const a = soft(clamp(n - i)), x = -R + (i + .5) * w, s = 2 * r(x); if (a > 0) { V += a * s * s * w; side = s; } b.set((x - w / 2) * k + .012, .075, w * k - .024, a ? s * k * a : 0, s * k); }); return [["slice side", n2(side)], ["volume so far", n2(V, 1)]]; }; },
  K => { const X = x => -2 + 2 * x, Y = y => y * .4 + .05, t = K.tube(.09, 0), l = K.tube(.065, 1, 200), D = Array.from({ length: 13 }, () => K.ball(.125, 2)), E = exp(2); t.set(u => [X(2 * u), Y(exp(2 * u)), -.12]);
    return p => { const n = round(lerp(1, 12, p)), h = 2 / n, P = [1]; for (let i = 0; i < n; i++) P.push(P[i] * (1 + h)); l.set(u => { const q = u * n, i = min(n - 1, Math.floor(q)); return [X(q * h), Y(lerp(P[i], P[i + 1], q - i)), .12]; }); D.forEach((d, i) => { d.visible = i <= n; if (i <= n) d.position.set(X(i * h), Y(P[i]), .12); }); return [["steps", n], ["Euler’s y(2)", n2(P[n])], ["real y(2)", n2(E)]]; }; },
  K => { const n = 8, g = .5, pl = K.box(0, .06), Q = []; pl.set(-n * g / 2 - .12, 0, n * g + .24, .16, n * g + .24); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i - 3.5) * g, z = (j - 3.5) * g, dot = K.add(new THREE.CylinderGeometry(.075, .075, .03, 18), 2), b = K.add(new THREE.SphereGeometry(.19, 24, 16), 1); dot.position.set(x, .17, z); b.position.set(x, .33, z); Q.push({ b, dot, d: hypot(x + .25, z - .25) + .55 * abs(sin(i * 12.9 + j * 78.2)) }); } Q.sort((a, b) => a.d - b.d);
    return p => { const t = lerp(0, 9, p), F = 64 / (1 + 31 * exp(-t)); Q.forEach((q, i) => { const a = soft(clamp(F - i)); q.b.scale.setScalar(max(.001, a)); q.b.visible = a > 0; }); return [["week", n2(t, 1)], ["fish", round(F)], ["new fish per week", n2(F * (1 - F / 64), 1)]]; }; },
  K => { const N = 160, L = 5, sc = .84, th = u => 1.15 * sin(u * 7.4 + .35), t = K.tube(.1, 1, N), r = K.box(0, .04), a = K.ball(.17, 2), b = K.ball(.17, 2); r.set(-L * sc / 2 - .1, 0, L * sc + .2, .3, .5); for (let i = 0; i <= 10; i++) { const q = K.box(2, .01); q.set(-L * sc / 2 + i * L * sc / 10 - .014, .3 - (i % 2 ? .11 : .2), .028, i % 2 ? .11 : .2, .02, .255); }
    return p => { const q = soft(p), P = [[0, 0]]; for (let i = 0; i < N; i++) { const w = th((i + .5) / N) * (1 - q), o = P[i]; P.push([o[0] + L / N * cos(w), o[1] + L / N * sin(w)]); } const Y = P.map(o => o[1]), lo = min(...Y), W = P[N][0], up = lerp(1.0, .5, q), at = o => [(o[0] - W / 2) * sc, (o[1] - lo) * sc + up, .1]; t.set(u => at(P[round(u * N)])); a.position.set(...at(P[0])); b.position.set(...at(P[N])); return [["end to end", n2(hypot(W, P[N][1]))], ["curve length", n2(L)]]; }; }
 ],
 series: [
  K => { const B = [], G = .035; let x = -1.4, y = .08, w = 2.8, h = 2.8; for (let i = 0; i < 9; i++) { const b = K.box([0, 1, 2][i % 3], .05); if (i % 2) { B.push([b, x, y, w - G, h / 2 - G]); y += h / 2; h /= 2; } else { B.push([b, x, y, w / 2 - G, h - G]); x += w / 2; w /= 2; } }
    return p => { const q = p * 9; let n = 0; B.forEach(([b, x, y, w, h], i) => { const a = soft(clamp(q - i + .001 + (i === 0 ? 1 : 0))); if (a > .5) n++; b.set(x, y, w, h, .75); b.position.z = (1 - a) * 2.4; b.scale.setScalar(max(.001, a)); }); return [["pieces", n], ["total", n2(1 - .5 ** n, 3)]]; }; },
  K => { const N = 24, A = [], B = []; for (let i = 0; i < N; i++) { A.push(K.box(i % 2, .02)); B.push(K.box(i % 2 ? 2 : 0, .02)); } const k = .76, lid = K.box(2, .03); lid.set(.35, 1.645 * k + .03, 1.5, .05, 1.2); return p => { const n = round(lerp(1, N, p)); let a = 0, b = 0; for (let i = 0; i < N; i++) { const u = 1 / (i + 1), v = u * u; A[i].set(-1.75, a * k, 1.25, u * k - .012, 1); B[i].set(.48, b * k, 1.25, max(.004, v * k - .008), 1); A[i].visible = i < n; B[i].visible = i < n; if (i < n) { a += u; b += v; } } return [["1/n total", n2(a)], ["1/n² total", n2(b)]]; }; },
  K => { const X = x => x * .34, Y = y => 1.55 + y * .85, s = K.tube(.12, 0), t = K.tube(.09, 1, 140), F = [1, 6, 120, 5040, 362880, 39916800], T = (n, x) => { let q = 0; for (let k = 0; k <= n; k++) q += (k % 2 ? -1 : 1) * x ** (2 * k + 1) / F[k]; return q; }; s.set(u => { const x = lerp(-6.3, 6.3, u); return [X(x), Y(sin(x)), -.1]; });
    return p => { const q = p * 4.999, n = Math.floor(q), m = soft(part(q - n, .25, .95)), g = x => lerp(T(n, x), T(n + 1, x), m); let L = 6.3; while (L > .4 && abs(g(L)) > 1.75) L -= .04; t.set(u => { const x = lerp(-L, L, u); return [X(x), Y(g(x)), .12]; }); return [["powers used", (m > .5 ? n + 2 : n + 1)], ["highest", "x" + "<sup>" + (2 * (m > .5 ? n + 1 : n) + 1) + "</sup>"]]; }; },
  K => { const N = 12, B = Array.from({ length: N }, (_, i) => K.box(i % 2 ? 1 : 0, .04)); return p => { const x = lerp(.3, 1.12, p); B.forEach((b, i) => b.set(-2.1 + i * .352, 0, .32, max(.012, x ** i * .85), .8)); return [["x", n2(x)], ["total", x < .995 ? n2(1 / (1 - x)) : "no total"]]; }; },
  K => { const P = t => [1.95 * cos(t), 1.55 + 1.2 * sin(2 * t), .7 * sin(t)], c = K.tube(.09, 0, 200), b = K.ball(.21, 1), v = K.rod(.06, 2); c.set(u => P(u * tau)); return p => { const t = p * tau, q = P(t), dx = -1.95 * sin(t), dy = 2.4 * cos(2 * t); b.position.set(...q); v.from(q, [q[0] + dx * .62, q[1] + dy * .62, q[2] + .7 * cos(t) * .62]); return [["dx/dt", n2(dx, 1)], ["dy/dt", n2(dy, 1)], ["speed", n2(hypot(dx, dy), 1)]]; }; },
  K => { const y0 = 1.5, R = 1.45, r = a => cos(2 * a), P = a => [R * r(a) * cos(a), y0 + R * r(a) * sin(a)], sf = K.grid(200, 6, 0), t = K.tube(.065, 1, 240), arm = K.rod(.04, 2), b = K.ball(.17, 1); return p => { const A = max(.03, p) * tau; sf.set((u, v) => { const q = P(u * A); return [q[0] * v, y0 + (q[1] - y0) * v, .1 - .5 * v * v]; }); t.set(u => { const q = P(u * A); return [q[0], q[1], -.36]; }); const q = P(A); arm.from([0, y0, .1], [q[0], q[1], -.3]); b.position.set(q[0], q[1], -.3); return [["angle", deg(A)], ["r", n2(r(A))]]; }; }
 ],
 more: {
  derivatives: K => { const b = K.ball(1.12, 0), l = K.rod(.085, 1), o = K.ball(.16, 2), y0 = 1.2, R = 1.12; b.position.set(0, y0, 0); return p => { const a = lerp(2.35, .8, p), x = (R + .06) * cos(a), y = y0 + (R + .06) * sin(a); stick(l, x, y, -cos(a) / sin(a), 1.75); o.position.set(x, y, 0); return []; }; },
  practice: K => { const B = [..."ABCD"].map((ch, i) => { const g = new THREE.Group(), d = K.add(new THREE.CylinderGeometry(.68, .68, .3, 64), i === 1 ? 1 : 0), rim = K.ring(.66, .05, i === 1 ? 1 : 0), t = K.glyph(ch, .95, i === 1 ? 2 : 2, .16); d.rotation.x = PI / 2; rim.position.z = .14; t.position.z = .2; g.add(d, rim, t); K.root.add(g); g.position.set(i % 2 ? .8 : -.8, i > 1 ? .72 : 2.3, 0); return g; }); return p => { B.forEach((g, i) => { const q = soft(clamp(1 - abs(p * 5 - 1 - i))); g.position.z = -q * .3 + .1; g.rotation.x = q * .25; g.rotation.y = -q * .25; }); return []; }; },
  formulas: K => { const L = [["∫", 1.6, -1.0, 2.32, 0], ["π", 2, 1.0, 2.25, 1], ["Σ", 1.5, -1.0, .72, 2], ["√", 1.75, 1.0, .8, 0]].map(([c, s, x, y, m]) => { const g = K.glyph(c, s, m, .42); g.position.set(x, y, 0); return g; }); return p => { L.forEach((g, i) => g.rotation.y = -.35 + .9 * sin(p * PI + i * .9)); return []; }; },
  /* the first page: a point rolls along a curve, and the seven topics rise under it as bars */
  open: K => { const f = x => 1.75 + .8 * sin(x * .95 + .55) + .09 * x, df = x => .76 * cos(x * .95 + .55) + .09, B = Array.from({ length: 7 }, (_, i) => K.box(i, .05)), t = K.tube(.075, 7, 120), l = K.rod(.05, 7), b = K.ball(.24, 8), band = K.ring(.226, .028, 7), cq = new THREE.Color("#E6E0D6"), c = new THREE.Color(); band.rotation.y = PI / 2; b.add(band); K.own = true; K.mats[7].color.set(C.cream); K.mats[8].color.set("#E62E12"); let was = 0, shown = 0;
    /* s.draw: how much of the curve is there, s.g: how far each bar is up, s.drop: how high the ball is above the curve, s.roll: how far it has turned */
    K.tops = i => { const h = f(i - 3) * was; return [[i - 3.46, h, .5], [i - 2.54, 0, .5]]; };
    return s => { const { x, lit, tall, draw = 1, drop = 0 } = s, up = Math.hypot(1, df(x) * tall), y = f(x) * tall; if (tall !== was || draw !== shown) { was = tall; shown = draw; t.set(u => { const q = lerp(-3.5, -3.5 + 7 * draw, u); return [q, f(q) * tall, .62]; }); } let area = 0; const N = 40; for (let i = 0; i < N; i++) area += f(-3.5 + (x + 3.5) * (i + .5) / N) * (x + 3.5) / N;
      B.forEach((o, i) => { const g = s.g ? s.g[i] : soft(clamp(x + 3.5 - i)); o.set(i - 3.46, 0, .92, lerp(.07, f(i - 3) * tall, g), 1); K.mats[i].color.copy(cq).lerp(c.set(s.colors[i]), lit[i] || 0); }); l.visible = !drop; if (!drop) stick(l, x, y, df(x) * tall, .85, .72); b.visible = draw > .3; b.position.set(x - df(x) * tall / up * .3, y + .3 / up + drop, .66); b.rotation.z = -(s.roll || 0); return [["slope", n2(df(x))], ["area", n2(area)]]; }; },
  /* practice score: ten bars under a curve that rise as you answer */
bars: K => { const f = u => .75 + .45 * sin(u * 6 + .4), B = Array.from({ length: 24 }, () => K.box(0, .04)); return (st, now) => { const n = st.length; B.forEach((b, i) => { if (i >= n) { b.visible = false; return; } const [k, g] = st[i]; b.material = K.mats[k]; b.set(-5 + (i + .04) * 10 / n, 0, 9.2 / n, k ? lerp(.12, f(i / n), g) : i === now ? .34 : .12, .9); }); return []; }; }
 }
};

/* ---------- one renderer paints every card ---------- */
let R = null, lost = 0, env = null, W0 = 0, H0 = 0; const made = new Map();
function start(){ if (R !== null) return R; try { R = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); } catch (e) { R = false; return R; }
  R.domElement.addEventListener("webglcontextlost", () => { R = null; W0 = H0 = 0; made.clear(); if (lost++ < 3 && window.S3.again) setTimeout(window.S3.again, 400); else R = false; }); R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.setClearColor(0, 0); R.autoClear = false; const pm = new THREE.PMREMGenerator(R); env = pm.fromScene(new RoomEnvironment(), .04).texture; return R; }
function stage(tp, i, bg){
  const key = tp + "/" + i + bg; if (made.has(key)) return made.get(key);
  const pal = i === "open" ? Array(9).fill("#fff") : tp === "more" && i === "bars" ? ["#1B2654", "#0F8F62", C.red] : tp === "more" && i === "practice" ? [C.night, C.red, C.cream] : ON[bg] || ON[C.blue], K = kit(pal), set = S[tp][i](K), sc = new THREE.Scene(); sc.add(K.root); sc.environment = env;
  const key1 = new THREE.DirectionalLight("#fff", 2.1), rim = new THREE.DirectionalLight("#8FA8FF", .7); key1.position.set(-3.2, 6.5, 5); key1.target.position.set(0, 1, 0); key1.castShadow = true; key1.shadow.mapSize.set(1024, 1024); Object.assign(key1.shadow.camera, { left: -5.5, right: 5.5, top: 4.5, bottom: -4.5, near: 1, far: 16 }); key1.shadow.radius = 5; key1.shadow.bias = -.0006; key1.shadow.normalBias = .03; rim.position.set(4, 3, -4); sc.add(key1, key1.target, rim);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .3 })); fl.rotation.x = -PI / 2; fl.position.y = -.01; fl.receiveShadow = true; sc.add(fl);
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 80), o = { K, set, sc, cam, fl, pal, key: key1, rim, yaw: tp === "applications" && i === 5 ? -.5 : -.32, up: tp === "applications" && { 4: .5, 5: 1.05, 9: .42, 11: .8 }[i] || .2, read: [], cy: tp === "applications" && i === 5 ? .1 : 1.5 }; made.set(key, o); return o;
}
/* how much room the object takes over its whole movement, so that it fills its card */
function measure(o){
  const B = new THREE.Box3(), b = new THREE.Box3(), pts = []; o.sc.updateMatrixWorld(true);
  for (let i = 0; i <= 8; i++) { o.set(i / 8); o.sc.updateMatrixWorld(true); o.K.root.traverseVisible(m => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); b.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); if (isFinite(b.min.x)) { B.union(b); for (let k = 0; k < 8; k++) pts.push(V(k & 1 ? b.min.x : b.max.x, k & 2 ? b.min.y : b.max.y, k & 4 ? b.min.z : b.max.z)); } }); }
  const r = V(cos(o.yaw), 0, -sin(o.yaw)), u = V(-sin(o.yaw) * sin(o.up), cos(o.up), -cos(o.yaw) * sin(o.up)); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(p => { const x = p.dot(r), y = p.dot(u); x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); });
  const c = r.clone().multiplyScalar((x0 + x1) / 2).addScaledVector(u, (y0 + y1) / 2); return { c, w: min(5.6, x1 - x0) + .1, h: min(4.4, y1 - y0) + .1 };
}
/* paint scene o into the 2D canvas g. view = where the object sits, in canvas pixels */
function paint(o, g, W, H, view, p, q = {}){
  const w = min(W, 2600), h = min(H, 2000); if (w > W0 || h > H0) { W0 = max(W0, w); H0 = max(H0, h); R.setSize(W0, H0, false); }
  if (!q.wide && !o.fit) o.fit = measure(o); o.read = o.set(p, q.now); o.K.mats.forEach((m, i) => { if (!o.K.own) m.color.set(q.quiet ? QUIET[i] : o.pal[i] === C.red ? "#E62E12" : o.pal[i]); m.envMapIntensity = q.quiet ? .28 : .4; }); o.key.intensity = q.quiet ? 1.25 : 1.75; o.rim.intensity = q.quiet ? 2.4 : .7; o.fl.visible = !q.quiet && !q.flat;
  const a = view.w / view.h, yaw = o.yaw * (q.turn === undefined ? 1 : q.turn) + (q.x || 0), up = o.up + (q.y || 0), f = q.wide ? { c: V(0, q.cy), w: q.wide, h: q.tall } : o.fit || (o.fit = measure(o));
  const t = Math.tan(13 * PI / 180), hh = max(f.h / 2, f.w / 2 / a) * (q.pad || 1.05), d = max(hh, hh * a) / t + 1; // the wide side never opens past 26 degrees, so nothing bends
  o.cam.fov = 2 * Math.atan(hh / d) * 180 / PI; o.cam.aspect = a; o.cam.position.set(f.c.x + sin(yaw) * cos(up) * d, f.c.y + sin(up) * d, f.c.z + cos(yaw) * cos(up) * d); o.cam.lookAt(f.c); o.cam.setViewOffset(view.w, view.h, -view.x, -view.y, W, H);
  R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true); R.clear(); R.render(o.sc, o.cam); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(R.domElement, 0, H0 - h, w, h, 0, 0, W, H); return o.read;
}
/* where a point of the scene sits in its canvas, from 0 to 1 */
const where = (o, p) => { const v = V(...p).project(o.cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
window.S3 = { where, start, stage, paint, S };
