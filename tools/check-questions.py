"""Checks the answers of the newest practice questions (batch 4) in index.html with sympy and mpmath.

  pip install sympy
  python3 -I tools/check-questions.py

The four choices are read from the page itself. For each question the answer is worked out again from the
mathematics: exactly one choice must match it, and it must be the one the page marks correct.
Questions about ideas (WORDS) name the text of the right choice and, where possible, test the reason.
It also checks every question in the bank for broken data: ids, marked answer, repeated choices, Mongolian text.
"""
import json, pathlib, subprocess, sys
from collections import Counter
from sympy import *
from sympy.parsing.sympy_parser import parse_expr, standard_transformations, implicit_multiplication_application, convert_xor
import mpmath as mp
import re   # after sympy, which has its own re

ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = r"""
const fs=require('fs'),vm=require('vm'),h=fs.readFileSync(process.argv[1],'utf8');
const cut=(f,t)=>{const a=h.indexOf('\n'+f),b=h.indexOf('\n'+t,a);if(a<0||b<0)throw Error(f);return h.slice(a,b)};
let code=cut('const v = s =>','let lvl =')+cut('const y = v("y")','const quiz =');
let i=h.indexOf('\nconst wxShown');while((i=h.indexOf('\nQ.push(',i))>=0){const e=h.indexOf('\n);',i);
  if(h.slice(i,e).includes('id:"L41"'))code+=h.slice(h.indexOf('\nconst qGraph'),i);
  code+=h.slice(i,e+3);i=e}
console.log(JSON.stringify(vm.runInNewContext(code+'\nQ.forEach(q=>{if(!q.d)q.d=DIFF[q.id]||2});Q')));"""
Q = json.loads(subprocess.check_output(["node", "-e", JS, str(ROOT / "index.html")]))
BY = {q["id"]: q for q in Q}
en = lambda s: s["en"] if isinstance(s, dict) else s
bad = []

# ---------- the whole bank ----------
if len(BY) != len(Q): bad.append("repeated id")
for q in Q:
    o = [en(z) for z in q["o"]]
    if len(o) != 4 or len(set(o)) != 4: bad.append(f"{q['id']}: needs four different choices")
    if q["a"] not in range(4): bad.append(f"{q['id']}: marked answer")
    if q["d"] not in (1, 2, 3) or q["lvl"] not in ("AB", "BC"): bad.append(f"{q['id']}: level")
    if any(isinstance(z, dict) and not (z["en"].strip() and z["mn"].strip()) for z in [q["q"], q["e"], *q["o"]]): bad.append(f"{q['id']}: empty text")
    if re.search(r">undefined<|undefined[^\w ]*\d", json.dumps(q)) and "undefined\"" not in json.dumps(q): bad.append(f"{q['id']}: undefined in text")

# ---------- reading a choice ----------
x, y, t, n, k, h, p, C, th = symbols("x y t n k h p C theta", real=True)
FR, INT = re.compile(r'<span class="fr"><span>((?:(?!<span class="fr">).)*?)</span><span>((?:(?!<span class="fr">).)*?)</span></span>'), re.compile(r'<span class="v">(.*?)</span>')
def plain(s):
    s = INT.sub(r"\1", en(s))
    s = re.sub(r'√<span class="rt">(.*?)</span>', r" sqrt(\1)", s)
    while FR.search(s): s = FR.sub(r"((\1)/(\2))", s)
    s = re.sub(r"\b(sin|cos|tan|sec|csc|cot)<sup>(\d)</sup>(x|\([^()]*(?:<sup>.*?</sup>)?[^()]*\))", r"(\1(\3))**\2", s)
    s = re.sub(r"<sup>(.*?)</sup>", r"**(\1)", s)
    s = re.sub(r"√x", "sqrt(x)", s)
    s = re.sub(r"x²", "x**2", s)
    for a, b in (("−", "-"), ("π", "pi"), ("·", "*"), ("∞", "oo"), ("θ", "theta")): s = s.replace(a, b)
    return re.sub(r"ln\|(.*?)\|", r"log(Abs(\1))", s)
def value(s):
    s = plain(s)
    m = re.fullmatch(r"(?:down at )?(-?[\d./]+)(?: (?:ft|m|cm|km|cm²|cm³)(?:/[sh])?)?", s)
    if m: return Rational(m[1])
    s = re.sub(r"^y = ", "", s)
    s = re.sub(r"(?<![a-zA-Z])e(?![a-zA-Z])", "(E)", s).replace("ln", "log").replace("arctan", "atan")
    s = re.sub(r"\b(log|sin|cos|tan|sec) (\d*[a-z]|\d+)\b", r"\1(\2)", s)
    if s in ("does not exist", "The integral diverges"): return None
    return parse_expr(s, local_dict={"x": x, "y": y, "t": t, "C": C, "E": E, "theta": th}, transformations=standard_transformations + (implicit_multiplication_application, convert_xor))
def same(a, b, d):
    if a is None or b is None: return a is b
    if d: a, b = diff(a, d), b
    r = sympify(a) - sympify(b)
    if r in (0,): return True
    if sympify(a).is_infinite or sympify(b).is_infinite: return a == b
    free = sorted(r.free_symbols, key=str)
    pts = [dict(zip(free, c)) for c in ((0.31, 0.74), (0.83, 1.12), (1.27, 0.45))]
    return all(abs(complex(N(r.subs(pt)))) < 1e-9 for pt in pts)

A, ANTI, NUM, WORDS = {}, {}, {}, {}
q2 = Rational
# ---------- limits ----------
A["L41"] = limit((x**2 - 16)/(x - 4), x, 4)
A["L42"] = limit(x + 1, x, 2, "-") if limit(x + 1, x, 2, "-") == limit(5 - x, x, 2, "+") else None
A["L43"] = limit(5 - x, x, 4) - limit(x/2, x, 4)
vals = [3, -1, 4, -2]; A["L44"] = Integer(sum(a*b < 0 for a, b in zip(vals, vals[1:])))
A["L45"] = limit(sin(4*x)/(7*x), x, 0); A["L46"] = limit((exp(5*x) - 1)/x, x, 0)
A["L47"] = limit((1/x - q2(1, 3))/(x - 3), x, 3); A["L48"] = Integer(2*3 - (-2)**2)
A["L49"] = limit((exp(x) + 4)/(exp(x) - 2), x, -oo); A["L50"] = Integer((5 - 1) + (5 - 1))
WORDS["L51"] = ("is 4", limit(4 - x**2, x, 0) == limit(4 + x**2, x, 0) == 4)
A["L52"] = limit((1 - cos(4*x))/(x*sin(x)), x, 0)
X = symbols("X", positive=True)
A["L53"] = limit(sqrt(4*X**2 + X) - 2*X, X, oo); A["L54"] = limit((x + 1)/(x - 2), x, 2, "-")
WORDS["L55"] = ("2<sup>x</sup>", all(limit(c/2**X, X, oo) == 0 for c in (X**10, q2(3, 2)**X, X**2*log(X))))
A["L56"] = limit(-(x - 3)/(x**2 - 9), x, 3); A["L57"] = limit((sin(x) - cos(x))/(tan(x) - 1), x, pi/4)
A["L58"] = limit((x**2 - x - 6)/(x**2 - 9), x, 3)
# ---------- derivatives ----------
def slope(F, a, b): return (-diff(F, x)/diff(F, y)).subs({x: a, y: b}) if F.subs({x: a, y: b}) == 0 else sys.exit("point not on curve")
for i, F in {"D51": x**3 + 4/x, "D52": sin(x) + cos(x), "D53": log(5*x), "D54": sqrt(4*x + 1), "D55": x**2*cos(x), "D56": sin(x)/x, "D57": tan(x**2), "D58": 5**(2*x), "D70": atan(sqrt(x)), "D71": diff(sin(x), x, 49)}.items(): A[i] = diff(F, x)
f_, fp, g_, gp = {1: 4, 2: 1, 3: 2}, {1: 3, 2: 5, 3: -2}, {1: 2, 2: 3, 3: 1}, {1: 6, 2: -1, 3: 4}
A["D59"] = Integer(fp[g_[1]]*gp[1]); A["D60"] = Integer(fp[3]*g_[3] + f_[3]*gp[3]); A["D61"] = q2(1, {2: 4, 3: 5, 5: 7}[3])
A["D62"] = slope(x**3 + y**3 - 9, 1, 2)
F = sin(x*y) - x; A["D63"] = -diff(F, x)/diff(F, y); A["D64"] = slope(x**2 + x*y + y**2 - 7, 1, 2)
corner = {1: ((3, 3), (2, -1)), 3: ((1, 1), (-1, 1)), 5: ((3, 1), (1, 0))}   # x: (values from left and right), (slopes from left and right)
A["D65"] = Integer(sum(vl[0] == vl[1] and sl[0] != sl[1] for vl, sl in corner.values()))
A["D66"] = limit((sqrt(16 + h) - 4)/h, h, 0); A["D67"] = limit((cos(x) - q2(1, 2))/(x - pi/3), x, pi/3)
A["D68"] = 1 + diff(exp(2*x), x).subs(x, 0)*x
a_, b_ = symbols("a b"); A["D69"] = solve([2*a_ - 6, a_ + b_ - 5], [a_, b_])[b_]
WORDS["D72"] = ("At 3 minutes the water is decreasing at 5 liters per minute.", True)
A["D73"] = limit((x - sin(x))/x**3, x, 0); A["D74"] = diff(exp(-x**2), x, 2).subs(x, 0)
F = x**2 - x*y + y**2 - 12
WORDS["D75"] = ("(2, 4) and (−2, −4)", set(solve([F, diff(F, x)], [x, y])) == {(2, 4), (-2, -4)})
NUM["D76"] = mp.findroot(lambda z: 3*z*z + mp.cos(z) - 5, 1.3)
# ---------- integrals ----------
for i, F in {"I53": 6*x**2 - 4*x + 1, "I55": sec(x)*tan(x), "I66": x**2*(x**3 + 1)**4, "I68": exp(sqrt(x))/sqrt(x), "I70": tan(x), "I71": (x**2 + 3)/(x + 1), "I73": (5*x + 1)/((x - 1)*(x + 2)), "I75": x**2*exp(x)}.items(): ANTI[i] = F
A["I54"] = integrate(sqrt(x), (x, 1, 4)); A["I56"] = integrate(x**5 + 2, (x, -3, 3))
acc = Piecewise((2, x < 2), (6 - 2*x, x < 4), (-2, True)); G = lambda b: integrate(acc, (x, 0, b))
A["I57"] = G(6); A["I58"] = max([0, 2, 3, 6], key=lambda b: G(Integer(b)))
WORDS["I59"] = ("2 < x < 4", diff(6 - 2*x, x) < 0)
T, V = [0, 2, 5, 8], [3, 7, 6, 2]
A["I60"] = sum(q2((T[i+1] - T[i])*(V[i] + V[i+1]), 2) for i in range(3)); A["I61"] = Integer(4*(3 + 6))
WORDS["I62"] = ("the left sum and the trapezoidal sum", (lambda s: s[0] > s[3] and s[2] > s[3] and s[1] < s[3])((1.0, 0.5, 0.75, float(log(2)))))   # 1/x on [1, 2], one piece: left, right, trapezoid, exact
riem = sum(3/mp.mpf(4000)*mp.sqrt(1 + 3*mp.mpf(i)/4000) for i in range(1, 4001))
WORDS["I63"] = (None, [abs(mp.quad(f, r) - riem) < .01 for f, r in ((lambda z: mp.sqrt(1 + z), [0, 1]), (mp.sqrt, [1, 4]), (mp.sqrt, [0, 3]), (lambda z: mp.sqrt(1 + z), [1, 4]))])
A["I64"] = diff(Integral(exp(t**2), (t, x, 3)), x).doit(); A["I65"] = Integer(4 - 7)
A["I67"] = integrate(log(X)/X, (X, 1, exp(2))); A["I69"] = integrate(1/sqrt(1 - x**2), (x, 0, q2(1, 2)))
A["I72"] = integrate(x*exp(2*x), (x, 0, 1)); A["I74"] = integrate(x/(x**2 + 1)**2, (x, 0, oo))
WORDS["I76"] = ("p > 1/3", integrate(X**(-3*q2(1, 3)), (X, 1, oo)) == oo and integrate(X**(-3*q2(1, 2)), (X, 1, oo)) == 2)
A["I77"] = Integer(5 - 3)
NUM["I78"] = 20 + mp.quad(lambda z: 5 + 2*mp.sin(z) - 4, [0, 6])
# ---------- applications ----------
A["A51"] = diff(2*t**3 - 9*t**2, t, 2).subs(t, 2)
WORDS["A52"] = ("x = −1 and x = 3", set(solve(diff(x**3 - 3*x**2 - 9*x, x), x)) == {-1, 3})
WORDS["A53"] = ("−1 < x < 2", solveset((x - 2)*(x + 1) < 0, x, S.Reals) == Interval.open(-1, 2))
F = x**3 - 3*x + 1; A["A54"] = max(F.subs(x, c) for c in (0, 1, 3))
FP = q2(2, 5)*(x - 2)*(x - 5); A["A55"] = [c for c in solve(FP, x) if diff(FP, x).subs(x, c) < 0][0]
WORDS["A56"] = ("3.5 < x < 6", solveset(diff(FP, x) > 0, x, S.Reals) == Interval.open(q2(7, 2), oo))
vel = Piecewise((2*x, x < 2), (8 - 2*x, True)); A["A57"] = integrate(vel, (x, 0, 4)) - integrate(vel, (x, 4, 6))
WORDS["A58"] = ("0 < t < 2 and 4 < t < 6", [(vel*diff(vel, x)).subs(x, c) > 0 for c in (1, 3, 5)] == [True, False, True])
WORDS["A59"] = ("moving left and speeding up", (-2)*(-1) > 0)
A["A60"] = q2(6*2, 8); A["A61"] = q2(4*30 + 3*40, 5); s_ = q2(24, 3*2**2); A["A62"] = 12*2*s_
WORDS["A63"] = ("4.7, which is too high", 5 - 3*q2(1, 10) == q2(47, 10))
WORDS["A64"] = ("x<sup>2/3</sup>", limit(X**q2(2, 3)/X, X, 0) == oo)
A["A65"] = Integer(3 + 4*5)
F = 2*x*(12 - x**2); A["A66"] = max(F.subs(x, c) for c in solve(diff(F, x), x))
A["A67"] = [r for r in solve(diff(2*pi*X**2 + 32*pi/X, X), X) if r.is_real][0]
A["A68"], A["A69"], A["A70"] = sqrt(x**2 + 9), 1/(1 - sin(x)), 20 + 60*exp(-2*t)
assert all(simplify(z) == 0 for z in (diff(A["A68"], x) - x/A["A68"], A["A68"].subs(x, 0) - 3, diff(A["A69"], x) - A["A69"]**2*cos(x), A["A69"].subs(x, 0) - 1, diff(A["A70"], t) + 2*(A["A70"] - 20), A["A70"].subs(t, 0) - 80))
WORDS["A71"] = (None, [False, False, False, "field:X => -X" in (ROOT / "index.html").read_text()])
A["A72"] = pi*integrate(x - x**2/4, (x, 0, 4)); A["A73"] = pi*integrate(y, (y, 0, 4)); A["A74"] = pi/8*integrate((x - x**2)**2, (x, 0, 1))
A["A75"] = integrate(y + 2 - y**2, (y, -1, 2)); A["A76"] = integrate(1/x, (x, 1, E))/(E - 1)
F = q2(1, 100)*x*(200 - x); A["A77"] = F.subs(x, solve(diff(F, x), x)[0])
X_, Y_ = Integer(1), Integer(2)
for _ in range(2): X_, Y_ = X_ + q2(1, 10), Y_ + q2(1, 10)*(2*X_ - Y_)
A["A78"] = Y_
WORDS["A79"] = ("too low, because the curve bends up away from its tangent lines", (1 + .5)**2 < mp.e)   # y' = y, step 0.5
A["A80"] = integrate(sqrt(1 + diff(q2(2, 3)*X**q2(3, 2), X)**2), (X, 0, 3)); A["A81"] = max(solve(3*x - x**2/100, x))
NUM["A82"] = mp.sqrt(3)/4*mp.quad(lambda z: mp.log(z + 1)**2, [0, 3])
# ---------- series, parametric, polar ----------
N_ = symbols("N", positive=True, integer=True)
WORDS["S42"] = ("diverges, because the terms don’t approach 0", limit(2*N_/(3*N_ + 1), N_, oo) == q2(2, 3))
A["S43"] = summation(3*q2(1, 4)**N_, (N_, 0, oo))
WORDS["S44"] = (None, [e > 1 for e in (.5, 1, 1.1, .9)])
WORDS["S45"] = ("0, converges", limit(2/(N_ + 1), N_, oo) == 0)
WORDS["S46"] = (None, [0 < limit((2*N_ + 1)/(N_**3 + 5)*N_**e, N_, oo) < oo and e > 1 for e in (1, 2, 3, 4)])
WORDS["S47"] = ("diverges by the integral test", limit(log(log(X)), X, oo) == oo)
WORDS["S48"] = ("converges conditionally", limit(N_/(N_**2 + 1), N_, oo) == 0 and limit(N_/(N_**2 + 1)*N_, N_, oo) == 1 and diff(X/(X**2 + 1), X).subs(X, 5) < 0)
WORDS["S49"] = ("[−3, 5)", Sum((-1)**N_/N_, (N_, 1, oo)).is_convergent() and not Sum(1/N_, (N_, 1, oo)).is_convergent())
A["S50"] = limit(1/(N_ + 1), N_, oo)
A["S51"] = series(1/(1 + x**2), x, 0, 6).removeO(); A["S52"] = series(exp(3*x), x, 0, 3).removeO().coeff(x, 2)
A["S53"] = 2 - x + q2(6, 2)*x**2 + q2(12, 6)*x**3; A["S54"] = diff(3 + 4*(x - 2)**2 - 5*(x - 2)**3, x, 3).subs(x, 2)
A["S55"] = Integer(next(c for c in range(1, 200) if q2(1, (c + 1)**2) <= q2(1, 100))); A["S56"] = 6*q2(1, 2)**4/factorial(4)
A["S57"] = 1/(1 - x); assert series(-log(1 - x), x, 0, 4).removeO() == x + x**2/2 + x**3/3 and diff(-log(1 - x), x).equals(1/(1 - x))
A["S58"] = integrate(1 - x**4/2, (x, 0, 1)); A["S59"] = cos(pi)
A["S60"] = (diff(t**3, t)/diff(2*t + 1, t)).subs(t, 2)
WORDS["S61"] = ("t = ±1", set(solve(diff(t**3 - 3*t, t), t)) == {-1, 1})
A["S62"] = sqrt((1 + 2*2)**2 + (3*2**2)**2); A["S63"] = integrate(sqrt(trigsimp(diff(cos(3*t), t)**2 + diff(sin(3*t), t)**2)), (t, 0, pi))
A["S64"] = integrate(4*sin(th)**2 - 1, (th, pi/6, 5*pi/6))/2; A["S65"] = integrate(9*cos(3*th)**2, (th, -pi/6, pi/6))/2
WORDS["S66"] = ("moving closer to the origin", diff(2 + 2*cos(th), th).subs(th, pi/2) < 0 < (2 + 2*cos(pi/2)))
r_ = 2*sin(th); A["S67"] = (diff(r_*sin(th), th)/diff(r_*cos(th), th)).subs(th, pi/6)
NUM["S68"] = mp.quad(lambda z: mp.sqrt(z**4 + mp.cos(z)**2), [0, 2]); NUM["S69"] = mp.quad(lambda z: (z + mp.sin(2*z))**2, [0, mp.pi/2])/2

# ---------- compare ----------
new = [q["id"] for q in Q[next(i for i, q in enumerate(Q) if q["id"] == "L41"):]]
def matches(i):
    q, hits = BY[i], None
    if i in A: hits = [same(value(o), A[i], None) for o in q["o"]]
    elif i in ANTI: hits = [same(value(o), ANTI[i], x) for o in q["o"]]
    elif i in NUM: hits = [en(o).replace("−", "-") == mp.nstr(NUM[i], 12) or f"{float(NUM[i]):.3f}" == en(o).replace("−", "-") for o in q["o"]]
    elif i in WORDS:
        text, why = WORDS[i]
        hits = [bool(w) for w in why] if text is None else [INT.sub(r"\1", en(o)) == text and bool(why) for o in q["o"]]
    return hits
for i in new:
    q = BY[i]
    try: hits = matches(i)
    except Exception as err: bad.append(f"{i}: can't read {[plain(o) for o in q['o']]} ({type(err).__name__})"); continue
    if hits is None: bad.append(f"{i}: not checked")
    elif sum(hits) != 1 or not hits[q["a"]]: bad.append(f"{i}: marked {q['a']}, matches {hits}  {[plain(o) for o in q['o']]}")
print(f"{len(Q)} questions in the bank. Checked {len(new)} answers: {sum(i in A or i in ANTI or i in NUM for i in new)} by calculation, {sum(i in WORDS for i in new)} about ideas.")
print("Marked answers in the new ones:", dict(sorted(Counter("ABCD"[BY[i]["a"]] for i in new).items())), "topics:", dict(Counter(BY[i]["tp"] + " " + BY[i]["lvl"] for i in new)))
print("\n".join(bad) if bad else "All good.")
sys.exit(bool(bad))
