/* The first page and the home page.
   First page (#front): a point rolls along a curve, the seven topics rise under it as bars, and Start turns the bars into the seven cards of the home page. */
(() => {
"use strict";
const $ = i => document.getElementById(i), root = document.documentElement, home = $("home"), front = $("front"), say = (en, mn) => L(N(en, mn)), { CALM } = P3;
const GO = ["limits", "derivatives", "integrals", "applications", "series", "practice", "formulas"], art = id => ART.A.home[id], left = () => { const l = loadJSON("pc-last", null); return l && LESSONS[l.tp] && LESSONS[l.tp][l.i] ? l : null; };

/* ---------- the cards ---------- */
let light = null, cards = [];
function words(){
  const l = left(), n = Math.floor(Q.length / 10) * 10;
  $("homeAsk").textContent = say("What are you studying today?", "Өнөөдөр юу үзэх вэ?");
  $("homeGrid").innerHTML = GO.map(id => { const s = sections.find(s => s.id === id), sub = s ? (l && l.tp === id ? say("Next: ", "Дараагийнх: ") + L(LESSONS[id][l.i].t) : say(LESSONS[id].length + " lessons", LESSONS[id].length + " хичээл")) : id === "practice" ? say(n + "+ questions", n + "+ асуулт") : say(F.length + " formulas", F.length + " томьёо"); return P3.card(art(id), id, s ? L(s.short) : t(id === "practice" ? "navPractice" : "tabFormulas"), sub); }).join("");
  cards = [...$("homeGrid").children]; cards.forEach((c, i) => P3.dress(c, art(GO[i]))); light = P3.lights(cards);
  $("homeMore").innerHTML = [["placement", say("Placement test", "Түвшин тогтоох тест")], ["daily", say("Question of the day", "Өдрийн асуулт")], ["graph", t("navGraph")], ["frp", t("navFrp")], ["frq", t("navFrq")], ["progress", t("navProgress")], ["privacy", t("privTitle")], ["delete-data", t("delTitle")]].map(([h, x]) => `<a href="#${h}">${x}</a>`).join("");
  $("homeMore").querySelector('[href="#daily"]').onclick = e => { e.preventDefault(); today(true); };
  $("homeToday").textContent = say("Today", "Өнөөдөр"); $("homeSign").textContent = t("signUpShort"); $("homeLog").textContent = t("frLogin"); $("todayX").setAttribute("aria-label", say("Close", "Хаах"));
  if ($("frSub") && $("frSub").getAttribute("aria-label") !== t("frSub")) $("frSub").textContent = t("frSub");
  if ($("frEnter")) $("frEnter").textContent = say("Start", "Эхлэх"); signed(); if (!home.hidden && !root.classList.contains("fronted")) lit();
}
const lit = () => { const l = left(), s = !l && suggestTopic(); light(cards[GO.indexOf(l ? l.tp : s ? s.s.id : "limits")]); };
const signed = () => { $("homeSign").hidden = $("homeLog").hidden = !!TG.signedIn; };
const form = login => { let n = 0; (function go(){ if (TG.openGate) { TG.openGate("first"); if (login) $("toSignIn").click(); } else if (n++ < 40) setTimeout(go, 150); })(); };
$("homeSign").onclick = () => form(false); $("homeLog").onclick = () => form(true); if ($("frIn")) $("frIn").onclick = () => form(true); $("homeFind").onclick = () => $("findBtn").click();

/* ---------- today: the daily question and the to-do list ---------- */
const drawer = $("today"); let back = null;
function today(on){ if (on === !drawer.hidden) return; if (on) { back = document.activeElement; drawer.hidden = false; void drawer.offsetWidth; drawer.classList.add("on"); $("todayX").focus({ preventScroll: true }); } else { drawer.classList.remove("on"); setTimeout(() => { drawer.hidden = true; }, CALM ? 0 : 350); if (back && back.isConnected) back.focus({ preventScroll: true }); if (/^#daily/.test(location.hash)) history.replaceState(null, "", "#home"); } document.body.classList.toggle("today-open", on); }
$("homeToday").onclick = () => today(true); $("todayX").onclick = () => today(false); drawer.addEventListener("click", e => { if (e.target === drawer) today(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !drawer.hidden && !document.querySelector("dialog[open]") && !document.body.classList.contains("gate-open")) today(false); });

function visit(){ // called when the page changes
  const on = !home.hidden; document.body.classList.toggle("on-home", on);
  if (on) { words(); if (/^#daily/.test(location.hash)) today(true); } else if (!drawer.hidden) { drawer.classList.remove("on"); drawer.hidden = true; document.body.classList.remove("today-open"); }
}

/* ---------- the first page ---------- */
let opened = !root.classList.contains("fronted");
function enter(){ // the page goes away, whatever it was doing
  if (opened) return; opened = true; try { sessionStorage.setItem("pc-opened", "1"); } catch (e) {} root.classList.remove("fronted"); front.remove(); $("app").inert = false; window.pcOpened = true; dispatchEvent(new Event("pc-opened")); if (!home.hidden) lit();
}
/* the title: letters of a font that can change width. The ones above the ball get wide and the others give way, so each line keeps its length.
   where() is the ball's place on the screen (0 to 1), or null before it has landed */
function title(where, el = $("frWord"), font = '900 40px "PC Title"', rows = el.textContent.split(" "), late = .06, across = false){
  const text = el.textContent, mix = (a, b, p) => a + (b - a) * p, clamp = (u, a = 0, b = 1) => Math.max(a, Math.min(b, u)), soft = u => u * u * (3 - 2 * u), WIDE = [50, 100, 200]; let lines = [], t = 0, then = 0, gone = 0, at = .5;
  el.setAttribute("aria-label", text); el.innerHTML = rows.map(w => `<span aria-hidden="true">${[...w].map(c => `<i>${c}</i>`).join("")}</span>`).join(" ");
  const fit = () => { lines = [...el.children].map(w => { const L = [...w.children], A = WIDE.map(k => { L.forEach(e => e.style.fontStretch = k + "%"); return L.map(e => e.getBoundingClientRect().width); }); L.forEach(e => e.style.fontStretch = ""); return { L, A, P: L.map((e, i) => (i + .5) / L.length), all: A[1].reduce((a, b) => a + b, 0) }; });
    if (across) { const R = lines.map(o => o.L.map(e => e.getBoundingClientRect())), all = R.flat(), l = Math.min(...all.map(r => r.left)), w = Math.max(...all.map(r => r.right)) - l; lines.forEach((o, j) => o.P = R[j].map(r => (r.left + r.width / 2 - l) / w)); } };
  const width = (o, i, k) => k < 100 ? mix(o.A[0][i], o.A[1][i], (k - 50) / 50) : mix(o.A[1][i], o.A[2][i], (k - 100) / 100);
  const step = now => {
    if (opened) return; const dt = then ? Math.min(.05, (now - then) / 1000) : 0; then = now; if (!document.hidden && !document.body.classList.contains("gate-open")) {
      t += dt; if (gone) gone = Math.min(1, gone + dt / .7); const b = where(), swell = 3.1 * soft(clamp((t - .5) / 1.2)) * (1 - gone); at = mix(at, b === null ? .5 - .5 * Math.cos(t * 1.4) : b, 1 - Math.exp(-9 * dt));
      for (const o of lines) {
        const g = o.P.map(p => .42 + swell * Math.exp(-(((p - at) / .17) ** 2))), k = s => g.map(v => clamp(50 + s * v, 50, 200)); let a = 0, z = 400;
        for (let q = 0; q < 14; q++) { const s = (a + z) / 2; k(s).reduce((sum, v, i) => sum + width(o, i, v), 0) > o.all ? z = s : a = s; }
        k(a).forEach((v, i) => { const e = o.L[i].style, c = soft(clamp((t - i * late) / .5)); e.fontStretch = v.toFixed(1) + "%"; e.transform = `translateY(${(1 - c) * .4 - gone * gone * .6}em)`; e.opacity = c * (1 - gone); });
      }
    }
    if (gone < 1) requestAnimationFrame(step); };
  if (CALM) return () => {}; const hide = o => el.style.opacity = o; hide(0); document.fonts.load(font, text).catch(() => {}).then(() => { if (opened) return; fit(); hide(""); requestAnimationFrame(step); addEventListener("resize", () => { if (!opened) fit(); }); });
  return () => { gone = gone || .001; };
}
const t2 = (...a) => t(...a);
function opening(){
  /* the ball rolls to one end of the curve and back for as long as the page is open: slow over the top, fast through the dip. PATH[n] is where it is after n steps of 1/60 s */
  const hill = x => 1.75 + .8 * Math.sin(x * .95 + .55) + .09 * x, lean = x => .76 * Math.cos(x * .95 + .55) + .09, END = 3.2, PATH = [-END + .002];
  while (PATH.length < 2000) { const x = PATH[PATH.length - 1], v = 2.05 * Math.sqrt(2.95 - hill(x)) * Math.sqrt(Math.min(1, (END - Math.abs(x)) / .7)) / Math.hypot(1, lean(x)), n = x + Math.max(.003, v / 60); if (n >= END) break; PATH.push(n); }
  const roll = t => { const L = PATH.length - 1, u = (t * 60) % (2 * L), k = u > L ? 2 * L - u : u, i = Math.floor(k); return PATH[i] + ((PATH[i + 1] || PATH[i]) - PATH[i]) * (k - i); }, DIP = PATH.findIndex(x => x > -2.15) / 60;
  const at = front.querySelector(".q-pc"), dl = $("frNum"), colors = GO.map(id => art(id)[0]), st = { x: roll(DIP), lit: colors.map(() => 0), g: colors.map(() => 0), tall: 1, colors, draw: 0, drop: 3, roll: 0 }, speed = colors.map(() => 0), p = P3.pic(front, at, ["#04060D", "", ["more", "open"]], { p: st, wide: 7.7, tall: 3.4, cy: 1.45, flat: true });
  let start = 0, from = 0, t = 0, fall = 0, ride = DIP, go = 0, then = performance.now(); const ease = u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
  const place = () => { const a = at.clientWidth / Math.max(1, at.clientHeight); st.tall = Math.max(1, Math.min(2.1, 7.7 / a / 3.3)); p.tall = 3.3 * st.tall; p.cy = 1.42 * st.tall; };
  const show = () => { P3.draw(p); const R = P3.say(p.read || []); if (dl.children.length !== R.length) dl.innerHTML = R.map(() => "<div><dt></dt><dd></dd></div>").join(""); [...dl.children].forEach((e, i) => { if (e.firstChild.textContent !== R[i][0]) e.firstChild.textContent = R[i][0]; e.lastChild.textContent = R[i][1]; }); };
  /* first the curve draws itself, then the ball drops on it, bounces and starts to roll */
  const arrive = dt => {
    st.draw = ease(Math.min(1, t / 1)); if (t < .8) return;
    if (st.drop || fall) { fall -= 15 * dt; st.drop += fall * dt; if (st.drop <= 0) { st.drop = 0; fall = fall < -1.6 ? -fall * .36 : 0; if (!fall) go = t; } }
    if (go) { const x = st.x; ride += dt * Math.min(1, (t - go) / .8); st.x = roll(ride); st.roll += (st.x - x) * Math.hypot(1, lean(x) * st.tall) / .24; }
  };
  /* a bar springs up when the ball is over it and takes its color */
  const bars = dt => st.g = st.g.map((g, i) => { const on = st.drop && !go ? 0 : Math.max(0, Math.min(1, st.x + 3.5 - i)); speed[i] += (70 * (on - g) - 9.5 * speed[i]) * dt; g = Math.max(0, g + speed[i] * dt); st.lit[i] = Math.max(0, Math.min(1, g * 1.3 - .15)); return g; });
  const clamp = u => Math.max(0, Math.min(1, u)), step = now => {
    if (opened) return; const dt = Math.max(0, Math.min(.05, (now - then) / 1000)); then = now; place(); if (!CALM) bars(dt);
    if (start) { const u = clamp((now - start) / 1700), e = ease(u); st.x = from + (3.5 - from) * e; st.lit = st.lit.map((l, i) => Math.max(l, Math.min(1, (st.x + 3.5 - i) * 1.4))); const k = ease(Math.max(0, (u - .3) / .7)); p.turn = 1 - k; p.x *= 1 - k; p.y += (-.2 - p.y) * k; st.draw = 1; st.drop = 0; st.g = st.g.map((g, i) => Math.max(g, clamp(st.x + 3.5 - i))); if (u === 1) { st.g = st.g.map(() => 1); show(); return become(); } }
    else if (!CALM) { t += dt; arrive(dt); p.x = .16 * Math.sin(t * .31); p.y = .05 * Math.sin(t * .23); }
    if (!document.hidden && !document.body.classList.contains("gate-open")) show(); if (!CALM) requestAnimationFrame(step); };
  /* each bar is swapped for a flat box in the same place, and the box flies to its card */
  const become = () => {
    const r = p.cv.getBoundingClientRect(), o = S3.stage("more", "open", p.bg), grid = $("homeGrid");
    const boxes = colors.map((c, i) => { const [a, b] = o.K.tops(i).map(q => S3.where(o, q)), e = document.createElement("div"), x = r.left + a[0] * r.width, y = r.top + a[1] * r.height, w = (b[0] - a[0]) * r.width, h = (b[1] - a[1]) * r.height; e.className = "q-fly"; e.style.cssText = `background:${c};left:${x}px;top:${y}px;width:${w}px;height:${h}px`; document.body.append(e); return [e, x, y, w, h]; });
    grid.style.opacity = 0; const done = () => { boxes.forEach(b => b[0].remove()); grid.style.opacity = ""; }; enter(); const cs = [...grid.children];
    Promise.all(boxes.map(([e, x, y, w, h], i) => { const c = cs[i].getBoundingClientRect(); return e.animate([{ left: x + "px", top: y + "px", width: w + "px", height: h + "px", borderRadius: "5px" }, { left: c.left + "px", top: c.top + "px", width: c.width + "px", height: c.height + "px", borderRadius: getComputedStyle(cs[i]).borderRadius }], { duration: 620, delay: i * 45, easing: "cubic-bezier(.6,0,.15,1)", fill: "both" }).finished; }))
      .then(() => { grid.style.opacity = ""; return Promise.all(boxes.map(([e], i) => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: i * 50, fill: "both" }).finished)); }).then(done, done);
  };
  $("frEnter").onclick = () => { if (start) return; if (CALM || !P3.ok()) return enter(); front.classList.add("off"); leave(); from = st.x; start = performance.now(); };
  /* the line under the name stretches the same way. Its two sentences sit side by side, or one under the other where there is no room */
  const ball = () => st.drop && !go ? null : clamp((st.x + 3.5) / 7), sub = $("frSub"); sub.textContent = t2("frSub"); sub.setAttribute("role", "img");
  const leaves = [title(ball), title(ball, sub, '800 40px "PC Line"', sub.textContent.split(/(?<=\? )/), .025, true)], leave = () => leaves.forEach(f => f());
  if (CALM) Object.assign(st, { x: 1, draw: 1, drop: 0, g: colors.map((c, i) => clamp(4.5 - i)), lit: colors.map((c, i) => clamp(4.5 - i)) }); requestAnimationFrame(step); if (CALM) addEventListener("resize", () => { if (!opened) { place(); show(); } });
}
addEventListener("pc-signed-in", enter); addEventListener("hashchange", () => { if (!opened && location.hash && location.hash !== "#home") enter(); });

/* ---------- start ---------- */
const wrap = (name, fn) => { const old = window[name]; window[name] = function(...a){ const r = old.apply(this, a); fn(); return r; }; };
{ const old = TG.setUser; TG.setUser = n => { old(n); setTimeout(signed, 0); }; } wrap("route", visit); wrap("applyLang", () => { if (!home.hidden) words(); else { signed(); } });
if (opened) front.remove(); else { $("app").inert = true; opening(); } words(); visit(); policyPic();
})();
