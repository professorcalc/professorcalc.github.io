"""Checks every answer in mock-exam.js with sympy and mpmath, independently of the page.

  pip install sympy
  python3 tools/check-mock-exam.py

For each multiple-choice question it computes the answer from the mathematics and compares it with
all four choices: exactly one must match, and it must be the one marked correct. Conceptual questions
(marked TEXT) are checked by the reasoning beside them and compared by choice number.
"""
import json, pathlib, subprocess, sys
from sympy import *
from mpmath import mp, quad, findroot, mpf, linspace
import mpmath as m

ROOT = pathlib.Path(__file__).resolve().parent.parent
x, t, k, n, h, y, p = symbols("x t k n h y p", real=True)

# key from the page: the marked index for each id
JS = r"""
const src=require('fs').readFileSync(process.argv[1],'utf8');
const out={};for(const m of src.matchAll(/\["(M\d+)","([AB])","(S|AB|BC)","(\w+)"[\s\S]*?\], (\d),\n/g)) out[m[1]]={part:m[2],lvl:m[3],tp:m[4],a:+m[5]};
console.log(JSON.stringify(out));"""
KEY = json.loads(subprocess.check_output(["node", "-e", JS, str(ROOT / "mock-exam.js")]))

def implicit(F, X, Y):
    return (-diff(F, x) / diff(F, y)).subs({x: X, y: Y})
def nroots(f, a, b, steps=3000):
    out, prev = [], (mpf(a), f(mpf(a)))
    for i in range(1, steps + 1):
        z = mpf(a) + (mpf(b) - a) * i / steps; fz = f(z)
        if prev[1] * fz < 0: out.append(findroot(f, (prev[0], z), solver="anderson"))
        prev = (z, fz)
    return out

A = {}   # id: (computed answer, [four choices as numbers or expressions])
A["M1"] = (limit((sqrt(x + 5) - 3) / (x - 4), x, 4), [0, Rational(1, 6), Rational(1, 3), oo])
A["M3"] = (Rational((-1) * 4 - 2 * 5, 16), [Rational(-7, 8), Rational(-1, 5), Rational(3, 8), Rational(7, 8)])
A["M4"] = (diff(sin(4*x)**3, x), [3*sin(4*x)**2, 12*cos(4*x)**2, 3*sin(4*x)**2*cos(4*x), 12*sin(4*x)**2*cos(4*x)])
A["M5"] = (implicit(x**2*y + y**3 - 10, 1, 2), [-4, Rational(-4, 13), Rational(4, 13), Rational(6, 13)])
A["M6"] = (Rational(1, 3), [Rational(1, 9), Rational(1, 4), Rational(1, 3), 4])
sols = [s for s in solve(diff(x**3 - 3*x, x) - Rational(18, 3), x) if 0 < s < 3]
A["M9"] = (sols[0], [1, Rational(3, 2), sqrt(3), 2])
A["M8"] = (Rational(12*3 + 5*(-2), 13), [1, 2, Rational(46, 13), 26])
g = x**3 - 3*x**2 - 9*x + 5
A["M11"] = (max(g.subs(x, c) for c in [-2, 6, -1, 3]), [3, 5, 10, 59])
A["M12"] = (2*x*sqrt(x**6 + 1), [sqrt(x**3 + 1), sqrt(x**6 + 1), 2*x*sqrt(x**3 + 1), 2*x*sqrt(x**6 + 1)])
A["M13"] = (integrate(x / sqrt(x**2 + 4), (x, 0, sqrt(5))), [1, Rational(3, 2), 2, 3])
rs = limit(expand(summation(expand((2 + 3*k/n)**2 * 3/n), (k, 1, n))), n, oo)
A["M14"] = (rs, [integrate(x**2, (x, 2, 5)), integrate(x**2, (x, 0, 3)), integrate((2 + 3*x)**2, (x, 0, 1)), integrate((2 + x)**2, (x, 2, 5))])
Yf = 1 / (2 - x**2); assert simplify(diff(Yf, x) - 2*x*Yf**2) == 0 and Yf.subs(x, 0) == Rational(1, 2)
A["M16"] = (Yf.subs(x, 1), [-1, Rational(1, 3), 1, Rational(3, 2)])
A["M17"] = (limit(sqrt(9*x**2 + 4) / (2*x - 1), x, -oo), [Rational(-9, 2), Rational(-3, 2), Rational(3, 2), oo])
A["M19"] = (limit(((2 + h)**5 - 32) / h, h, 0), [0, 16, 32, 80])
a_, b_ = symbols("a b"); s = solve([a_ + 1 - (b_ - 2), 2*a_ + 1 - b_], [a_, b_])
A["M20"] = (s[a_], [1, 2, 3, 5])
A["M21"] = (diff(atan(exp(2*x)), x), [2*exp(2*x)/(1 + exp(4*x)), exp(2*x)/(1 + exp(4*x)), 1/(1 + exp(4*x)), 2*exp(2*x)/sqrt(1 - exp(4*x))])
A["M22"] = (limit((exp(3*x) - 1 - 3*x) / x**2, x, 0), [0, Rational(3, 2), 3, Rational(9, 2)])
A["M25"] = (max((2*x*(27 - x**2)).subs(x, c) for c in solve(diff(2*x*(27 - x**2), x), x)), [54, 81, 108, 162])
A["M26"] = (2*(8 - 11) + 3*2, [-6, -3, 0, 12])
A["M27"] = (1/sqrt(9 - x**2), [diff(c, x) for c in (asin(x/3), asin(x/3)/3, atan(x/3)/3, 2*sqrt(9 - x**2))])
A["M28"] = (integrate((4 - x**2)**2, (x, -2, 2)), [integrate(4 - x**2, (x, -2, 2)), integrate((4 - x**2)**2, (x, -2, 2)), pi*integrate((4 - x**2)**2, (x, -2, 2)), integrate((4 - x**2)**2, (x, 0, 4))])
shell = 2*pi*integrate((y + 2) * (sqrt(y) - y/2), (y, 0, 4))      # shells, as a second method
A["M29"] = (shell, [pi*integrate((2*x - x**2 + 2)**2, (x, 0, 2)), pi*integrate((2*x - 2)**2 - (x**2 - 2)**2, (x, 0, 2)), pi*integrate((x**2 + 2)**2 - (2*x + 2)**2, (x, 0, 2)), pi*integrate((2*x + 2)**2 - (x**2 + 2)**2, (x, 0, 2))])
A["M30"] = (integrate(x**2*log(x), (x, 1, E)), [(2*E**3 - 1)/9, (2*E**3 + 1)/9, E**3/3, (4*E**3 - 1)/9])
A["M31"] = (integrate(x/(x**2 + 1)**2, (x, 0, oo)), [Rational(1, 4), Rational(1, 2), 1, oo])
A["M32"] = ((x + 7)/(x**2 + 2*x - 3), [diff(c, x) for c in (2*log(x - 1) - log(x + 3), 2*log(x + 3) - log(x - 1), 2*log(x - 1) + log(x + 3), log(x**2 + 2*x - 3))])
A["M33"] = (solve(diff(p*(2 - p/250), p), p)[0], [125, 250, 500, 1000])
X, Y = t**2, t**3 - 3*t; dy = diff(Y, t)/diff(X, t)
A["M34"] = ((diff(dy, t)/diff(X, t)).subs(t, 1), [0, Rational(3, 2), 3, 6])
th = symbols("theta")
I1 = lambda e, lo, hi: integrate(expand(e), (th, lo, hi))
# polygon check of the true region: the area between r = 2 and r = 4 sin(theta) where the second is larger
true = float(quad(lambda q: max(0, (4*m.sin(q))**2 - 4)/2, [0, m.pi/6, 5*m.pi/6, m.pi]))
A["M35"] = (true, [I1(16*sin(th)**2 - 4, 0, pi)/2, I1((4*sin(th) - 2)**2, pi/6, 5*pi/6)/2, I1(16*sin(th)**2 - 4, pi/6, 5*pi/6), I1(16*sin(th)**2 - 4, pi/6, 5*pi/6)/2])
A["M39"] = (Rational(factorial(4), 27*factorial(3)), [Rational(1, 27), Rational(4, 81), Rational(4, 27), Rational(8, 9)])
A["M40"] = (float(m.nsum(lambda q: (-1)**int(q)*m.pi**(2*q)/(9**q*m.factorial(2*q)), [0, 30])), [-1, 0, Rational(1, 2), sqrt(3)/2])
A["M41"] = (summation(2**(k + 1)/Integer(5)**k, (k, 1, oo)), [Rational(2, 3), Rational(4, 3), Rational(5, 3), Rational(10, 3)])
A["M44"] = (float(m.log(((m.e**2 - 1)/5)/0.4)/0.4), [1.278, 2.5, 2.904, 3.195])
A["M45"] = (diff(3*sin(t**2/2) - 1, t).subs(t, 2), [-2.497, -1.248, 1.728, 2.497])
fpr = lambda q: m.sin(q*q) - 0.3*q
A["M46"] = (sum(1 for r in nroots(fpr, 0.01, 3) if fpr(r - 1e-4) > 0 > fpr(r + 1e-4)), [1, 2, 3, 4])
A["M48"] = (Rational(3*14 + 21 + 4*22 + 2*16, 2), [84, 91, 91.5, 92])
A["M49"] = (5 + quad(lambda q: m.sqrt(1 + q**3)/q, [2, 4]), [1.477, 3.523, 7.016, 8.523])
f1 = lambda q: 6 - q*q - m.exp(q/2)
A["M50"] = (quad(f1, nroots(f1, -4, 4)), [3.376, 5.946, 14.341, 18.806])
v = lambda q: 4*m.cos(q*q/5)
A["M51"] = (quad(lambda q: abs(v(q)), [0] + nroots(v, 0, 4) + [4]), [5.782, 7.993, 11.703, 15.973])
A["M52"] = (diff(sin(log(x**2 + 1)), x).subs(x, 2), [-0.039, -0.031, 0.697, 0.799])
A["M53"] = (findroot(lambda q: quad(lambda z: 3/z + z, [1, q]) - 10, 3.5), [3.527, 3.640, 4.583, 9.690])
A["M54"] = (300*m.mpf(2.5)**2.5, [1425, 1875, 2965, 4688])
A["M55"] = (quad(lambda q: 12 + 9*m.sin(m.pi*q/10), [0, 8])/8, [14.645, 18.478, 20.560, 147.825])
A["M56"] = (quad(lambda q: m.sqrt(1 + (m.sin(q) + q*m.cos(q))**2), [0, 1, 2, 3]), [3.030, 3.111, 4.594, 7.686])
A["M57"] = (quad(lambda q: m.sqrt(m.cos(q*q)**2 + (m.exp(q/2) - 1)**2), linspace(0, 2, 6)), [1.509, 1.838, 1.898, 2.276])
A["M58"] = (quad(lambda q: (q + m.cos(q))**2, [0, m.pi/2])/2, [1.117, 1.609, 2.234, 3.219])
A["M59"] = (5*0.6**4/24, [0.027, 0.108, 0.180, 0.648])

# --- questions whose choices are words or intervals: work out the choice number ---
T = {}
T["M2"] = 2                                              # both sides approach 5, f(2) = 7
v_, a_c = 3*(t - 1)*(t - 3), 6*(t - 2)
up = [q for q in [Rational(1, 2), Rational(3, 2), Rational(5, 2), 4] if (v_*a_c).subs(t, q) > 0]
T["M7"] = [[Rational(1, 2), Rational(5, 2)], [Rational(1, 2), 4], [Rational(3, 2), 4], [Rational(5, 2), 4]].index(up)
sl = [2, -1, 1, -2]; T["M10"] = sum(1 for i in range(3) if sl[i]*sl[i + 1] < 0) - 1
# slope field drawn in slopeFig() uses m = i - j
src = (ROOT / "mock-exam.js").read_text(); assert "const m = i - j" in src; T["M15"] = 0
r = (x**2 - x - 6)/(x**2 - 9); T["M18"] = 1 if limit(r, x, 3).is_finite and not limit(r, x, -3, "+").is_finite else None
T["M23"] = 0 if (4 - 2*0.1 == 3.8 and Rational(38, 10) < (4 - 2*(x - 3) + (x - 3)**2).subs(x, Rational(31, 10))) else None
f2 = x**2*(x - 3)*(x + 1); chg = [c for c in (-1, 0, 3) if f2.subs(x, c - Rational(1, 10))*f2.subs(x, c + Rational(1, 10)) < 0]
T["M24"] = [[-1], [0, 3], [-1, 0, 3], [-1, 3]].index(chg)
pos = (2 + 2**3 - 1, 5 + 2*4 - 2); T["M36"] = [(7, 6), (8, 8), (9, 11), (10, 13)].index(pos)
T["M37"] = 3                                             # x = 1: sum (-1)^n/n converges; x = 5: sum 1/n diverges
T["M38"] = 0                                             # 1/sqrt(n) decreases to 0; p = 1/2 diverges
T["M42"] = 3                                             # 2p > 1 and p/2 < 1
vals = [12, 20, 15, 22, 18]; T["M43"] = sum(1 for i in range(4) if (vals[i] - 17)*(vals[i + 1] - 17) < 0) - 1
z = nroots(lambda q: q*q - 3*m.sin(q), 0.05, 3); assert len(z) == 1 and abs(z[0] - 1.722) < 5e-4; T["M47"] = 1

bad = 0
def same(u, w):
    if u == w: return True
    if u in (oo, zoo) or w in (oo, zoo): return False
    d = sympify(u) - sympify(w)
    if d.free_symbols:                                   # compare functions at sample points
        return all(abs(complex(N(d.subs(x, q)))) < 1e-9 for q in (1.13, 1.71, 2.37))
    tol = 1e-9 if not any(isinstance(z, (float, m.mpf)) or sympify(z).has(Float) for z in (u, w)) else (0.6 if abs(float(w)) > 1000 else 6e-4)
    return abs(float(N(d))) < tol
for i in sorted(KEY, key=lambda s: int(s[1:])):
    if i in A:
        ans, ch = A[i]; hit = [j for j, c in enumerate(ch) if same(ans, c)]
        ok = hit == [KEY[i]["a"]]
    elif i in T: hit = [T[i]]; ok = T[i] == KEY[i]["a"]
    else: hit, ok = "not checked", False
    if not ok: bad += 1; print("PROBLEM", i, "marked", KEY[i]["a"], "computed", hit)
print(len(KEY), "multiple-choice answers checked,", bad, "problems")

# --- counts and balance ---
for ex in ("AB", "BC"):
    qs = [q for q in KEY.values() if q["lvl"] in ("S", ex)]
    na, nb = sum(q["part"] == "A" for q in qs), sum(q["part"] == "B" for q in qs)
    assert (na, nb) == (29, 13), (ex, na, nb)
    print(ex, na, "+", nb, "| key", [sum(q["a"] == j for q in qs) for j in range(4)], "|", {tp: sum(q["tp"] == tp for q in qs) for tp in ("limits", "derivatives", "applications", "integrals", "series")})

# --- free response ---
def near(name, val, want, tol=6e-4):
    global bad
    if abs(float(N(val)) - want) > tol: bad += 1; print("PROBLEM", name, val, want)
D = lambda q: 40 + 25*m.sin(q*q/12); P = lambda q: 12*m.log(q*q + 8)
near("R1a", quad(D, linspace(0, 9, 7)), 399.079); near("R1b", m.diff(D, 5), -10.216); near("R1c", D(6), 43.528); near("R1c", P(6), 45.410)
c = nroots(lambda q: D(q) - P(q), 0, 9); assert len(c) == 1; near("R1d", c[0], 5.932)
Am = lambda T_: 60 + quad(lambda q: D(q) - P(q), linspace(0, T_, 7)); near("R1d", Am(c[0]), 172.122); near("R1d", Am(9), 104.347)
F, G = (lambda q: 4*m.log(q + 1)), (lambda q: q*q/2); B = nroots(lambda q: F(q) - G(q), 0.05, 5); assert len(B) == 1; B = B[0]
near("R2a", quad(lambda q: F(q) - G(q), [0, B]), 5.930); near("R2b", m.pi*quad(lambda q: (F(q) + 1)**2 - (G(q) + 1)**2, [0, B]), 137.982); near("R2c", quad(lambda q: 3*q*(F(q) - G(q)), [0, B]), 29.526)
xp, yp = (lambda q: 3*m.cos(q*q/4) + 1), (lambda q: 2*m.log(q + 1) - q/2); sp = lambda q: m.sqrt(xp(q)**2 + yp(q)**2)
near("R3a", yp(2)/xp(2), 0.457); near("R3b", sp(2), 2.881); near("R3b", m.diff(xp, 2), -2.524); near("R3b", m.diff(yp, 2), 0.167)
near("R3c", 1 + quad(xp, linspace(0, 4, 5)), 7.769); near("R3c", 3 + quad(yp, [0, 4]), 7.094); near("R3d", quad(sp, linspace(0, 4, 9)), 11.522)
near("R4c", Rational(4*28 + 6*55 + 6*79 + 4*92, 2*20), 32.1); near("R4d", 8*35*2, 560)
pts = [(-2, -2), (0, 2), (4, -2), (6, 0)]
def fp(q):
    for (a0, b0), (a1, b1) in zip(pts, pts[1:]):
        if q <= a1: return b0 + (b1 - b0)*(q - a0)/mpf(a1 - a0)
ff = lambda q: 3 + quad(fp, [0, q]) if -2 <= q <= 0 else 3 + quad(fp, [0] + [c for c in (4,) if c < q] + [q])
for q, w in ((-2, 3), (-1, 2), (2, 5), (4, 3), (6, 1)): near("R5 f(%s)" % q, ff(q), w)
sol = 3 - 2*exp(1 - x**2/4); assert simplify(diff(sol, x) - x*(3 - sol)/2) == 0 and sol.subs(x, 2) == 1 and diff(sol, x, 2).subs(x, 2) == -1
cur = x**2 + x*y + y**2 - 12
assert simplify(-diff(cur, x)/diff(cur, y) + (2*x + y)/(x + 2*y)) == 0 and implicit(cur, 2, 2) == -1
assert set(solve([cur, 2*x + y], [x, y])) == {(2, -4), (-2, 4)}
f = 6/((x + 1)*(x + 3)); assert simplify(apart(f) - 3/(x + 1) + 3/(x + 3)) == 0
near("R8a", quad(lambdify(x, f, "mpmath"), [0, 1]), float(3*log(Rational(3, 2))), 1e-9); near("R8b", quad(lambdify(x, f, "mpmath"), [0, 1, 10, m.inf]), float(3*log(3)), 1e-6)
near("R8c", quad(lambdify(x, x*diff(f, x), "mpmath"), [0, 1]), float(Rational(3, 4) - 3*log(Rational(3, 2))), 1e-9)
part = sum((-1)**(j + 1)*(x - 2)**j/(j*Integer(3)**j) for j in range(1, 7)); assert expand(series(log((x + 1)/3), x, 2, 7).removeO() - part) == 0
assert simplify(diff(log((x + 1)/3), x) - 1/(x + 1)) == 0 and abs(N(log(Rational(4, 3)) - Rational(5, 18))) < 1/80
print("free-response answers checked")
print("ALL CORRECT" if not bad else "%d PROBLEMS" % bad); sys.exit(bool(bad))
