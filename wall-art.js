/* The moving pictures on the cards of the home page wall (wall.js). Every picture is one idea from the lesson, drawn
   on a 512 x 640 canvas: draw(c, t), with t in seconds. Each one loops or drifts forever, so a card can be drawn at any moment.
   The title is written by wall.js in the top part of the card. */
const ART = (() => {
const C = { night: "#0B1236", black: "#04060D", blue: "#2546E6", red: "#F2492F", gold: "#F0B93A", cream: "#F3ECDD", sky: "#A9C6FF", pine: "#0E5C49" };
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, mix = (a, b, p) => a + (b - a) * p, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = p => { p = clamp(p); return p * p * (3 - 2 * p); };
const swing = (t, s) => .5 - .5 * cos(TAU * t / s); // 0 to 1 and back in s seconds
const loop = (t, s) => ((t / s) % 1 + 1) % 1;
const rgb = h => h[0] === "#" ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) : h.match(/\d+/g).map(Number), blend = (a, b, p) => { a = rgb(a); b = rgb(b); return `rgb(${a.map((x, i) => mix(x, b[i], clamp(p)) | 0)})`; };
const path = (c, f, a, b, n = 90) => { for (let i = 0; i <= n; i++) { const x = mix(a, b, i / n); i ? c.lineTo(x, f(x)) : c.lineTo(x, f(x)); } };
const area = (c, f, a, b, y, fill) => { c.beginPath(); c.moveTo(a, y); path(c, f, a, b); c.lineTo(b, y); c.closePath(); c.fillStyle = fill; c.fill(); };
const curve = (c, f, a, b, w, col, n) => { c.beginPath(); path(c, f, a, b, n); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const line = (c, x, y, X, Y, w, col) => { c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
const disc = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = col; c.fill(); };
const ball = (c, x, y, r, col) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .05, x, y, r); g.addColorStop(0, blend(col, "#FFFFFF", .55)); g.addColorStop(.35, col); g.addColorStop(1, blend(col, C.black, .55)); disc(c, x, y, r, g); };
const type = (c, s, x, y, size, col, align = "center", face = "math") => { c.font = face === "math" ? `italic 600 ${size}px "STIX Two Text", serif` : `600 ${size}px "PC Sans", sans-serif`; c.textAlign = align; c.textBaseline = "alphabetic"; c.fillStyle = col; c.fillText(s, x, y); };
/* a shaded surface: s(u, v) gives a point, u and v from 0 to 1. It is turned, sorted from back to front and lit from the upper left */
function mesh(c, s, nu, nv, col, { yaw = 0, pitch = 0, roll = 0, size = 100, x = 256, y = 400, far = 9, lines = 0 } = {}){
  const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll), pts = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    let [a, b, d] = s(i / nu, j / nv); [a, b] = [a * cr - b * sr, a * sr + b * cr]; [a, d] = [a * cy + d * sy, d * cy - a * sy]; [b, d] = [b * cp - d * sp, b * sp + d * cp];
    const k = far / (far - d); pts.push([a, b, d, x + a * size * k, y - b * size * k]);
  }
  const q = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const A = pts[i * (nv + 1) + j], B = pts[(i + 1) * (nv + 1) + j], D = pts[(i + 1) * (nv + 1) + j + 1], E = pts[i * (nv + 1) + j + 1];
    const u = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], w = [E[0] - B[0], E[1] - B[1], E[2] - B[2]];
    let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n) || 1; n = n.map(e => e / l); if (n[2] < 0) n = n.map(e => -e);
    q.push([A[2] + B[2] + D[2] + E[2], A, B, D, E, clamp(.12 + .95 * (n[0] * -.45 + n[1] * .55 + n[2] * .7)), i / nu, j / nv, Math.pow(clamp(n[0] * -.3 + n[1] * .42 + n[2] * .86), 26)]);
  }
  q.sort((a, b) => a[0] - b[0]); c.lineJoin = "round";
  for (const [, A, B, D, E, light, u, v, shine] of q) {
    const base = typeof col === "function" ? col(u, v) : col; let f = blend(blend(base, C.black, .72), base, light); if (shine > .05) f = blend(f, "#FFFFFF", shine * .6);
    c.beginPath(); c.moveTo(A[3], A[4]); c.lineTo(B[3], B[4]); c.lineTo(D[3], D[4]); c.lineTo(E[3], E[4]); c.closePath(); c.fillStyle = f; c.fill(); c.strokeStyle = lines ? "rgba(4,6,13,.55)" : f; c.lineWidth = lines || 1; c.stroke();
  }
}

/* [background, title colour, draw] */
const A = {
limits: [
  [C.blue, C.cream, (c, t) => { // two balls close in on a hole in a thick curve
    const f = x => 430 - 90 * sin((x - 40) / 150), d = 190 * Math.pow(1 - loop(t, 5), 2.2) + 34, x = 256;
    c.lineCap = "butt"; curve(c, f, -20, x - 25, 44, C.cream); curve(c, f, x + 25, 540, 44, C.cream);
    c.beginPath(); c.arc(x, f(x), 31, 0, TAU); c.lineWidth = 9; c.strokeStyle = C.gold; c.stroke();
    ball(c, x - d - 24, f(x - d - 24), 36, C.red); ball(c, x + d + 24, f(x + d + 24), 36, C.red); }],
  [C.cream, C.night, (c, t) => { // (x - 3) cancels, x + 3 is left
    const p = ease(loop(t, 5) * 3.2 - .5), q = ease(loop(t, 5) * 3.2 - 1.6), back = 1 - ease(loop(t, 5) * 12 - 11);
    c.globalAlpha = 1 - q * back; type(c, "(x−3)", 138, 372, 104, C.red); type(c, "(x−3)", 256, 560, 104, C.red); line(c, 40, 412, 472, 412, 9, C.night);
    [[36, 392, 240, 300], [150, 582, 362, 488]].forEach(a => { if (p > 0) line(c, a[0], a[1], mix(a[0], a[2], p), mix(a[1], a[3], p), 15, C.night); }); c.globalAlpha = 1;
    type(c, "x+3", mix(376, 256, q * back), mix(372, 500, q * back), mix(104, 250, q * back), C.blue); }],
  [C.black, C.cream, (c, t) => { // frames running away toward a point that is never reached
    const k = loop(t, 1.6), hue = [C.gold, C.red, C.cream, C.blue];
    for (let i = 0; i < 14; i++) { const s = Math.pow(.72, i - k), r = 380 * s, n = ((i - Math.floor(t / 1.6)) % 4 + 4) % 4; c.save(); c.translate(mix(300, 256, s), mix(380, 420, s)); c.rotate((i - k) * .09); c.fillStyle = blend(hue[n], C.black, clamp((i - k) / 12)); c.fillRect(-r, -r, 2 * r, 2 * r); c.fillStyle = C.black; const m = r * .9; c.fillRect(-m, -m, 2 * m, 2 * m); c.restore(); }
    disc(c, 300, 380, 4, C.cream); }],
  [C.red, C.cream, (c, t) => { // the jump closes
    const h = 150 * (1 - ease(swing(t, 6) * 1.5 - .1)), f = x => 440 - (x - 256) * .3, g = x => 440 - (x - 256) * .1 - (x - 256) ** 2 * .0016 - h;
    area(c, f, 0, 256, 660, C.night); area(c, g, 256, 512, 660, C.night); curve(c, f, -10, 256, 26, C.cream); curve(c, g, 256, 530, 26, C.cream);
    if (h > 6) { disc(c, 256, 440 - h, 25, C.gold); disc(c, 256, 440, 25, C.cream); disc(c, 256, 440, 14, C.red); } else disc(c, 256, 440, 28, C.gold); }],
  [C.gold, C.night, (c, t) => { // the squeeze
    const f = x => { const u = (x - 256) / 256; return 195 * u * u; }, w = x => { const u = (x - 256) / 256; return Math.abs(u) < .004 ? 0 : 185 * u * u * sin(3.2 / u + t * 1.6); };
    c.beginPath(); c.moveTo(0, 200); path(c, x => 420 - f(x), 0, 512); c.lineTo(512, 180); c.lineTo(0, 180); c.fillStyle = C.gold; c.fill();
    c.beginPath(); path(c, x => 420 - f(x), 0, 512); for (let i = 90; i >= 0; i--) { const x = 512 * i / 90; c.lineTo(x, 420 + f(x)); } c.closePath(); c.fillStyle = C.night; c.fill();
    c.lineJoin = "round"; curve(c, x => 420 + w(x), 0, 512, 7, C.cream, 420); ball(c, 256, 420, 24, C.red); }]
],
derivatives: [
  [C.night, C.cream, (c, t) => { // the secant turns into the tangent
    const f = x => 590 - .00135 * (x + 40) ** 2, h = 6 + 300 * Math.pow(1 - ease(swing(t, 7) * 1.1), 1.6), a = 170, b = a + h, m = (f(b) - f(a)) / h;
    area(c, f, 0, 512, 660, C.blue); c.beginPath(); c.moveTo(a, f(a)); c.lineTo(b, f(a)); c.lineTo(b, f(b)); c.closePath(); c.fillStyle = C.gold; c.fill();
    c.lineCap = "round"; line(c, a - 400, f(a) - 400 * m, a + 600, f(a) + 600 * m, 11, C.red); ball(c, a, f(a), 24, C.cream); ball(c, b, f(b), 24, C.red); }],
  [C.red, C.cream, (c, t) => { // the power comes down to the front
    const k = Math.floor(t / 2.4) % 4, p = ease(loop(t, 2.4) * 2.2 - .5), n = 5 - k, co = [1, 5, 20, 60][k], s = co === 1 ? "" : String(co);
    type(c, "x", 306, 520, 330, C.cream); const all = String(co * n); if (p < .97) type(c, String(n), mix(420, 116, p), mix(320, 512, p), mix(140, 170, p), C.gold); else type(c, all, 116, 512, all.length > 2 ? 110 : 160, C.gold); if (n > 2) { c.globalAlpha = p; type(c, String(n - 1), 430, 320, 140, C.night); c.globalAlpha = 1; }
    if (s) { c.globalAlpha = 1 - p; type(c, s, 116, 512, s.length > 1 ? 150 : 170, C.gold); c.globalAlpha = 1; } }],
  [C.sky, C.night, (c, t) => { // u times v, and the two strips that get added
    const p = swing(t, 5), d = 24 + 74 * p, x = 44, y = 608, w = 320, h = 270;
    c.fillStyle = C.blue; c.fillRect(x, y - h, w, h); c.fillStyle = C.red; c.fillRect(x + w + 8, y - h, d, h); c.fillStyle = C.gold; c.fillRect(x, y - h - 8 - d, w, d); c.fillStyle = C.night; c.fillRect(x + w + 8, y - h - 8 - d, d, d);
    type(c, "uv", x + w / 2, y - h / 2 + 46, 150, C.cream); }],
  [C.gold, C.night, (c, t) => { // one gear drives the other
    const gear = (x, y, r, n, a, col, hole) => { c.beginPath(); for (let i = 0; i < n; i++) for (const [q, R] of [[-.30, r - 17], [-.17, r + 17], [.17, r + 17], [.30, r - 17]]) { const z = a + (i + q) * TAU / n; c.lineTo(x + R * cos(z), y + R * sin(z)); } c.closePath(); c.fillStyle = col; c.fill(); disc(c, x, y, r * .34, hole); line(c, x, y, x + (r - 40) * cos(a), y + (r - 40) * sin(a), 14, hole); };
    const a = t * .35; gear(150, 500, 200, 24, a, C.night, C.gold); gear(432, 336, 125, 15, -a * 1.6 + .185, C.red, C.gold); }],
  [C.cream, C.night, (c, t) => { // a rod rolls around the circle, always tangent
    const a = -t * .6, x = 256, y = 420, r = 158, X = x + r * cos(a), Y = y + r * sin(a); ball(c, x, y, r, C.blue); c.lineCap = "round"; line(c, X + 330 * sin(a), Y - 330 * cos(a), X - 330 * sin(a), Y + 330 * cos(a), 18, C.red); disc(c, X, Y, 26, C.night); }],
  [C.blue, C.cream, (c, t) => { // a curve and its mirror image across y = x
    const w = .7 + .3 * sin(t * .8), f = u => Math.pow(u, 2.2 + w), S = 420, x0 = 46, y0 = 614, P = (u, v) => [x0 + S * u, y0 - S * v], N = 50;
    c.beginPath(); c.moveTo(...P(0, 0)); for (let i = 0; i <= N; i++) c.lineTo(...P(i / N, f(i / N))); for (let i = N; i >= 0; i--) c.lineTo(...P(f(i / N), i / N)); c.fillStyle = C.gold; c.fill();
    c.beginPath(); for (let i = 0; i <= N; i++) c.lineTo(...P(i / N, f(i / N))); c.lineTo(...P(0, 0)); c.fillStyle = C.red; c.fill(); c.lineCap = "round"; line(c, ...P(-.05, -.05), ...P(1, 1), 7, C.cream);
    const u = .35 + .5 * swing(t, 6); line(c, ...P(u, f(u)), ...P(f(u), u), 4, C.night); [[u, f(u)], [f(u), u]].forEach(q => disc(c, ...P(...q), 20, C.night)); }],
  [C.black, C.cream, (c, t) => { // zoom in at 0 over 0: both curves become lines
    const z = Math.pow(2, 3.4 * swing(t, 8)), Y = v => 420 - v * 90, g = (f, col, w) => { c.beginPath(); for (let i = 0; i <= 120; i++) { const u = (i / 60 - 1) * 3.2, v = clamp(f(u / z) * z, -5, 5); c.lineTo(256 + u * 82, Y(v)); } c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    c.beginPath(); for (let i = -8; i <= 8; i++) { const r = Math.pow(2, i / 1.5 + loop(3.4 * swing(t, 8), 1)); c.moveTo(256 + r * 30, 420); c.arc(256, 420, r * 30, 0, TAU); } c.strokeStyle = "rgba(169,198,255,.22)"; c.lineWidth = 2; c.stroke();
    c.lineCap = "round"; g(x => 1.7 * sin(1.5 * x), C.gold, 24); g(x => .7 * x + .5 * x * x * x, C.red, 24); disc(c, 256, 420, 20, C.cream); }]
],
integrals: [
  [C.blue, C.cream, (c, t) => { // the bars get thinner
    const n = [4, 7, 12, 22, 40][Math.min(4, Math.floor(swing(t, 9) * 5))], f = x => 400 - 88 * sin(x / 92 + .3) - 36 * sin(x / 41); const w = 512 / n;
    for (let i = 0; i < n; i++) { const y = f((i + .5) * w); c.fillStyle = i % 2 ? C.gold : C.cream; c.fillRect(i * w, y, w + .6, 640 - y); } curve(c, f, -5, 520, 12, C.red); }],
  [C.cream, C.night, (c, t) => { // the area so far, and the curve that records it
    const f = x => 330 - 46 * sin(x / 60) - 14 * sin(x / 23), F = x => (x * 1 + 46 * 60 * (1 - cos(x / 60)) / 100) * .36, p = 30 + 482 * swing(t, 9), b = 440;
    c.save(); c.beginPath(); c.rect(0, 0, 512, b); c.clip(); area(c, f, 0, 512, b, "#DDD2BC"); c.beginPath(); c.rect(0, 0, p, b); c.clip(); area(c, f, 0, 512, b, C.red); c.restore();
    area(c, x => 640 - F(x), 0, p, 640, C.blue); line(c, p, 250, p, 640, 6, C.night); disc(c, p, 640 - F(p), 20, C.gold); disc(c, p, f(p), 20, C.night); }],
  [C.night, C.cream, (c, t) => { // plus c: the same hill at every height
    const col = [C.red, C.gold, C.cream, C.sky, C.blue], k = loop(t, 3), s = Math.floor(t / 3); c.lineCap = "butt";
    for (let i = 0; i < 9; i++) { const y = 200 + (i + k) * 62, n = ((i - s) % 5 + 5) % 5; area(c, x => y + 70 - 70 * sin(x / 98 + .5) - 16 * sin(x / 40), 0, 512, 760, blend(col[n], C.night, i ? 0 : 1 - k)); } }],
  [C.gold, C.night, (c, t) => { // even stripes in u are uneven stripes in x
    const p = swing(t, 7), n = 13; for (let i = 0; i < n; i++) { const g = u => mix(u, u * u, p) * 540 - 14, a = g(i / n), b = g((i + .55) / n); c.beginPath(); c.moveTo(i / n * 540 - 14, 190); c.bezierCurveTo(i / n * 540 - 14, 400, a, 400, a, 640); c.lineTo(b, 640); c.bezierCurveTo(b, 400, (i + .55) / n * 540 - 14, 400, (i + .55) / n * 540 - 14, 190); c.fillStyle = i % 3 === 1 ? C.red : C.night; c.fill(); }
  }],
  [C.sky, C.night, (c, t) => { // one square, two areas
    const e = 1.1 + 1.5 * swing(t, 7), x = 46, y = 610, S = 420, f = u => Math.pow(u, e); c.fillStyle = C.red; c.fillRect(x, y - S, S, S); c.beginPath(); c.moveTo(x, y); for (let i = 0; i <= 50; i++) c.lineTo(x + S * i / 50, y - S * f(i / 50)); c.lineTo(x + S, y); c.fillStyle = C.blue; c.fill();
    type(c, "∫v du", x + 132, y - S + 112, 76, C.cream); type(c, "∫u dv", x + S - 128, y - 46, 76, C.cream); }],
  [C.black, C.cream, (c, t) => mesh(c, (u, v) => { const x = Math.pow(u, 1.5) * 9 + .75, r = 1.35 / x, a = v * TAU + t * .5; return [x - 3.1, r * cos(a), r * sin(a)]; }, 34, 28, (u, v) => (Math.floor(v * 28) % 4 < 2 ? C.gold : C.red), { yaw: .62, pitch: .3, size: 78, x: 215, y: 415 })]
],
applications: [
  [C.night, C.cream, (c, t) => { // a speed dial
    const x = 256, y = 470, R = 200, v = .5 + .33 * sin(t * .9) + .13 * sin(t * 2.3), a = q => Math.PI * (.9 + 1.2 * q); c.lineCap = "butt";
    c.beginPath(); c.arc(x, y, R, a(0), a(1)); c.lineWidth = 58; c.strokeStyle = "#1B2760"; c.stroke(); c.beginPath(); c.arc(x, y, R, a(0), a(v)); c.strokeStyle = C.gold; c.stroke();
    for (let i = 0; i <= 24; i++) { const q = a(i / 24), l = i % 4 ? 130 : 112; line(c, x + 152 * cos(q), y + 152 * sin(q), x + l * cos(q), y + l * sin(q), i % 4 ? 4 : 8, C.cream); }
    c.lineCap = "round"; line(c, x, y, x + 214 * cos(a(v)), y + 214 * sin(a(v)), 16, C.red); disc(c, x, y, 34, C.cream); }],
  [C.red, C.cream, (c, t) => { // the ladder slides, and its old places draw a curve
    const L = 400, x0 = 60, y0 = 610, p = swing(t, 7), at = (q, w, col) => { const a = mix(1.5, .08, q); line(c, x0, y0 - L * sin(a), x0 + L * cos(a), y0, w, col); }; c.fillStyle = C.night; c.fillRect(0, 170, x0 - 9, 470); c.fillRect(0, y0 + 9, 512, 40);
    c.lineCap = "round"; for (let i = 0; i <= 26; i++) if (i / 26 <= p) at(i / 26, 3, "rgba(243,236,221,.6)"); at(p, 20, C.gold); }],
  [C.pine, C.cream, (c, t) => { // zoom in far enough and the curve is its tangent
    const z = Math.pow(2, 4.4 * swing(t, 8)), f = u => .9 * sin(u * 1.25 + .4), a = f(0), m = 1.125 * cos(.4), P = (g, w, col) => { c.beginPath(); for (let i = 0; i <= 100; i++) { const u = (i / 50 - 1) * 2.9; c.lineTo(256 + u * 80, 410 - clamp((g(u / z) - a) * z, -4, 4) * 80); } c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    c.save(); c.beginPath(); c.arc(256, 410, 196, 0, TAU); c.fillStyle = C.cream; c.fill(); c.clip(); P(u => a + m * u, 26, C.gold); P(f, 13, C.night); c.restore(); c.beginPath(); c.arc(256, 410, 196, 0, TAU); c.lineWidth = 16; c.strokeStyle = C.gold; c.stroke(); disc(c, 256, 410, 17, C.red); }],
  [C.gold, C.night, (c, t) => { // the sun rides over the hill: flat exactly at the top
    const f = x => 600 - 250 * Math.exp(-(((x - 250) / 130) ** 2)) - 40 * sin(x / 70), d = x => (f(x + 1) - f(x - 1)) / 2, x = 60 + 390 * swing(t, 9), k = Math.hypot(1, d(x)), n = [d(x) / k, -1 / k]; ball(c, x + n[0] * 44, f(x) + n[1] * 44, 42, C.red); area(c, f, 0, 512, 660, C.night); c.lineCap = "round"; line(c, x - 95 / k, f(x) - 95 * d(x) / k, x + 95 / k, f(x) + 95 * d(x) / k, 11, C.cream); }],
  [C.cream, C.night, (c, t) => { const k = cos(t * .75); mesh(c, (u, v) => { const r = u * 1.75, a = v * TAU; return [r * cos(a), k * (1.35 - .88 * r * r) * .62, r * sin(a)]; }, 13, 40, (u, v) => (Math.floor(u * 13) % 2 ? C.blue : k > 0 ? C.red : C.gold), { yaw: t * .25, pitch: .5, size: 118, y: 425 }); }],
  [C.blue, C.cream, (c, t) => { // cut the corners, fold up the sides: which box holds the most?
    const s = .28 + .62 * swing(t, 7), w = 1.5 - s * .72, h = s * 1.25, yaw = .6 + .25 * sin(t * .4), side = (a, col) => mesh(c, (u, v) => { const q = [(u * 2 - 1) * w, (v * 2 - 1) * h * .8, w]; return [q[0] * cos(a) + q[2] * sin(a), q[1], q[2] * cos(a) - q[0] * sin(a)]; }, 1, 1, col, { yaw, pitch: .52, size: 112, y: 425 });
    mesh(c, (u, v) => [(u * 2 - 1) * w, -h * .8, (v * 2 - 1) * w], 1, 1, C.night, { yaw, pitch: .52, size: 112, y: 425 }); const S = [0, 1, 2, 3].map(i => [i * Math.PI / 2, [C.gold, C.red, C.gold, C.red][i]]).sort((a, b) => cos(a[0] + yaw) - cos(b[0] + yaw)); S.forEach(q => side(...q)); }],
  [C.black, C.cream, (c, t) => { // a field of slopes, and what flows through it
    const m = (x, y) => sin(x * 1.1 + t * .25) * cos(y * .9) * 1.6; c.lineCap = "round"; for (let i = 0; i < 15; i++) for (let j = 0; j < 14; j++) { const X = 18 + i * 34, Y = 196 + j * 34, s = m((X - 256) / 90, (Y - 420) / 90), k = 13 / Math.hypot(1, s); line(c, X - k, Y + s * k, X + k, Y - s * k, 6, s > 0 ? blend(C.blue, C.gold, s) : blend(C.blue, C.red, -s)); }
    for (let n = 0; n < 3; n++) { let y = [-1.5, .1, 1.5][n]; c.beginPath(); for (let i = 0; i <= 70; i++) { const x = -3 + i * 6 / 70; c.lineTo(256 + x * 90, 420 + y * 90); y -= m(x, y) * 6 / 70; } c.strokeStyle = C.cream; c.lineWidth = 7; c.stroke(); } }],
  [C.red, C.cream, (c, t) => mesh(c, (u, v) => { const y = u * 3.3 - 1.65, r = .74 + .42 * sin(y * 2.1 + .7) + .08 * y, a = v * TAU; return [r * cos(a), y, r * sin(a)]; }, 30, 36, (u, v) => Math.floor(v * 36) % 6 < 3 ? C.gold : C.cream, { yaw: t * .5, pitch: .3, roll: .16, size: 122, y: 414 })]
],
series: [
  [C.cream, C.night, (c, t) => { // halves of halves, forever
    const u = loop(t, 6) * 2, col = [C.red, C.blue, C.gold, C.night], S = 470 * Math.pow(2, u / 2), X = 491, Y = 616, r = Math.floor(t / 6) * 2; c.save(); c.beginPath(); c.rect(21, 184, 470, 432); c.clip();
    for (let m = -2; m < 16; m++) { const q = Math.floor(m / 2), w = S * Math.pow(2, -q), h = w * .92; c.fillStyle = col[((m + r) % 4 + 4) % 4]; m % 2 === 0 ? c.fillRect(X - w, Y - h, w / 2 + .5, h) : c.fillRect(X - w / 2, Y - h, w / 2 + .5, h / 2 + .5); } c.restore(); }],
  [C.pine, C.cream, (c, t) => { // one tower keeps growing, the other stops
    const n = 1 + Math.floor(loop(t, 8) * 34), H = 118; let a = 620, b = 620; for (let i = 1; i <= n; i++) { const h = H / i, g = H / (i * i); c.fillStyle = i % 2 ? C.gold : C.red; c.fillRect(60, a - h, 180, h - (h > 7 ? 3 : 0)); a -= h; c.fillStyle = i % 2 ? C.cream : C.sky; c.fillRect(280, b - g, 180, g - (g > 7 ? 3 : 0)); b -= g; } line(c, 266, 620 - H * 1.645, 474, 620 - H * 1.645, 5, C.cream); }],
  [C.red, C.cream, (c, t) => { // more terms hug the sine for longer
    const X = x => 256 + x * 40, Y = y => 420 - y * 82, T = (n, x) => { let s = 0, k = x; for (let i = 0; i <= n; i++) { s += k; k *= -x * x / ((2 * i + 2) * (2 * i + 3)); } return s; }, q = swing(t, 10) * 5.99, N = Math.floor(q);
    c.save(); c.beginPath(); c.rect(0, 186, 512, 460); c.clip(); c.lineJoin = "round"; for (let n = 0; n <= N; n++) { c.beginPath(); for (let i = 0; i <= 140; i++) { const x = -6.6 + 13.2 * i / 140; c.lineTo(X(x), Y(clamp(T(n, x), -9, 9))); } c.lineWidth = 8 + n * 2; c.strokeStyle = n === N ? C.gold : blend(C.red, C.night, .25 + n * .12); c.stroke(); } c.restore();
    c.beginPath(); for (let i = 0; i <= 100; i++) { const x = -6.6 + 13.2 * i / 100; c.lineTo(X(x), Y(sin(x))); } c.lineWidth = 9; c.strokeStyle = C.cream; c.stroke(); }],
  [C.night, C.cream, (c, t) => { // it works inside the circle and breaks outside
    const R = 172, x = 256, y = 410; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, s = R + 26 + 60 * Math.abs(sin(i * 12.9 + t * 1.3)); c.lineCap = "round"; line(c, x + (R + 20) * cos(a), y + (R + 20) * sin(a), x + s * cos(a), y + s * sin(a), 7, C.red); } disc(c, x, y, R, C.gold);
    for (let i = 5; i >= 0; i--) { const r = R * (i + loop(t, 1.8)) / 6; disc(c, x, y, r, i % 2 ^ Math.floor(t / 1.8) % 2 ? C.gold : C.cream); } disc(c, x, y, 14, C.night); }],
  [C.black, C.cream, (c, t) => { // a path drawn by two clocks at once
    const N = 110; c.lineCap = "round"; for (let i = 0; i < N; i++) { const s = t * 1.1 - (N - i) * .042, P = q => [256 + 205 * sin(2 * q + .4), 410 + 185 * sin(3 * q)], p = i / N; const a = P(s), b = P(s + .05); line(c, ...a, ...b, 4 + 40 * p, p < .5 ? blend(C.blue, C.red, p * 2) : blend(C.red, C.gold, p * 2 - 1)); } const h = [256 + 205 * sin(2 * (t * 1.1) + .4), 410 + 185 * sin(3 * t * 1.1)]; ball(c, ...h, 32, C.cream); }],
  [C.gold, C.night, (c, t) => { // a rose
    const rose = (k, R, a, col) => { c.beginPath(); for (let i = 0; i <= 260; i++) { const q = i / 260 * TAU, r = R * cos(k * q); c.lineTo(256 + r * cos(q + a), 410 + r * sin(q + a)); } c.fillStyle = col; c.fill("nonzero"); }; rose(4, 214, t * .22, C.red); rose(4, 160, -t * .3 + .39, C.night); rose(4, 104, t * .4, C.cream); disc(c, 256, 410, 20, C.gold); }]
],
more: [
  [C.cream, C.night, (c, t) => { const x = 256, y = 415; [[200, C.blue], [152, C.cream], [104, C.red], [56, C.cream], [24, C.night]].forEach(([r, col], i) => disc(c, x + sin(t * .9 + i * .5) * i * 5, y + cos(t * .8 + i * .5) * i * 5, r, col)); }], // placement
  [C.blue, C.cream, (c, t) => { const k = cos(t * .9); c.save(); c.translate(256, 0); c.scale(Math.abs(k) < .04 ? .04 : k, 1); for (let i = 14; i >= 0; i--) type(c, "?", i * 1.6, 610, 500, i ? C.night : C.gold, "center", "sans"); c.restore(); }], // question of the day
  [C.red, C.cream, (c, t) => { const n = Math.floor(t / 1.4) % 4; ["A", "B", "C", "D"].forEach((s, i) => { const x = 140 + (i % 2) * 232, y = 312 + (i > 1) * 224, on = i === n; disc(c, x, y, on ? 104 : 96, on ? C.gold : C.night); type(c, s, x, y + 34, 96, on ? C.night : C.cream, "center", "sans"); }); }], // practice
  [C.gold, C.night, (c, t) => { c.save(); c.beginPath(); c.rect(0, 170, 512, 470); c.clip(); const s = ["∫", "Σ", "π", "∂", "√", "∞", "Δ", "θ"]; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const d = j % 2 ? 1 : -1, x = ((i * 128 + d * t * 26) % 768 + 768) % 768 - 96; type(c, s[(i * 3 + j * 5) % 8], x, 300 + j * 112, 124, (i + j) % 3 ? C.night : C.red); } c.restore(); }], // formulas
  [C.black, C.cream, (c, t) => mesh(c, (u, v) => { const x = (u - .5) * 5, z = (v - .5) * 5, r = Math.hypot(x, z); return [x, .9 * cos(r * 2.1 - t * 1.6) * Math.exp(-r * .32), z]; }, 26, 26, (u, v) => { const r = Math.hypot(u - .5, v - .5) * 5; return blend(C.blue, C.sky, .5 + .5 * cos(r * 2.1 - t * 1.6)); }, { yaw: .7, pitch: .72, size: 92, y: 420, lines: 1 })], // graph
  [C.sky, C.night, (c, t) => { const p = loop(t, 7) * 6; c.fillStyle = C.cream; c.fillRect(66, 200, 380, 460); c.lineCap = "round"; for (let i = 0; i < 6; i++) { const y = 262 + i * 62, w = [280, 230, 290, 180, 260, 120][i] * clamp(p - i * .85, 0, 1); if (w > 1) { c.beginPath(); for (let k = 0; k <= 40; k++) { const x = w * k / 40; c.lineTo(114 + x, y + 9 * sin(x / 9 + i) * (1 - .3 * (k % 2))); } c.lineWidth = 9; c.strokeStyle = i === 5 ? C.red : C.blue; c.stroke(); } } }], // free response
  [C.night, C.cream, (c, t) => { for (let i = 0; i < 6; i++) { const k = i + loop(t, 3) ; c.save(); c.translate(256, 470 + 40 * (5 - k)); c.scale(.62 + k * .075, .62 + k * .075); c.rotate((i % 2 ? .05 : -.05)); c.globalAlpha = clamp(k < 1 ? k : 6 - k); c.fillStyle = [C.red, C.cream, C.gold, C.sky][((i - Math.floor(t / 3)) % 4 + 4) % 4]; c.fillRect(-190, -190, 380, 480); c.restore(); } c.globalAlpha = 1; }], // past papers
  [C.pine, C.cream, (c, t) => { c.lineCap = "round"; c.lineJoin = "round"; const n = 420, m = Math.floor(n * (.15 + .85 * swing(t, 9))); c.beginPath(); for (let i = 0; i < m; i++) { const q = i / n, a = q * 46; c.lineTo(60 + q * 380 + 58 * cos(a), 410 + 130 * sin(a) * (.5 + .5 * sin(q * 5 + .6))); } c.lineWidth = 13; c.strokeStyle = C.gold; c.stroke(); }] // notebook
]};
return { A, C, mix, clamp, ease };
})();
