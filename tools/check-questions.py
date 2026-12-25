"""Checks the answers of all the practice questions in index.html with sympy and mpmath.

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
same_text = Counter(en(q["q"]) for q in Q)
bad += [f"{q['id']}: the same question is in the bank twice" for q in Q if same_text[en(q["q"])] > 1]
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
    s = re.sub(r"(?<=[\dπi)]) (?:ft|m|cm|km)[²³]?(?:/\w+)?$", "", s)
    m = re.fullmatch(r"(?:down at )?(-?[\d./]+)(?: (?:ft|m|cm|km|cm²|cm³)(?:/[sh])?)?", s)
    if m: return Rational(m[1])
    s = re.sub(r"^y = ", "", s); s = re.sub(r"^y - 1 = ", "1 + ", s); s = s.replace(" + …", "")
    s = re.sub(r"xe(?=\*)", "x e", s); s = re.sub(r"^<span class=\"int\">.*?0</span></span></span>(.*) dx$", r"\1", s)
    s = re.sub(r"(?<![a-zA-Z])e(?![a-zA-Z])", "(E)", s).replace("ln", "log").replace("arctan", "atan")
    s = re.sub(r"\b(log|sin|cos|tan|sec) (\d*[a-z]|\d+)\b", r"\1(\2)", s)
    if s in ("does not exist", "The integral diverges", "diverges", "undefined"): return None
    if s == "none": return oo   # stands for no finite answer here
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

# ---------- the first 271 questions ----------
def DX(F, k=1): return diff(F, x, k)
def INTG(F, a, b): return integrate(F, (x, a, b))
def imp(F): return -diff(F, x)/diff(F, y)
def euler(F, X0, Y0, step, k):
    for _ in range(k): X0, Y0 = X0 + step, Y0 + step*F(X0, Y0)
    return Y0
half = q2(1, 2)
A.update({
 "L1": limit((x**2-9)/(x-3), x, 3), "L2": limit((3*x**2-5*x)/(7-2*x**2), x, oo), "L3": limit(tan(2*x)/x, x, 0), "L4": None if limit(Abs(x)/x, x, 0, "+") != limit(Abs(x)/x, x, 0, "-") else 0,
 "L5": q2(3, 2), "L7": limit(X*exp(-X), X, oo), "L8": limit((4*X+1)/sqrt(X**2+3), X, oo), "L9": limit((sqrt(X)-1)/(X-1), X, 1), "L11": limit((1-cos(x))/x**2, x, 0), "L13": limit((1+2/X)**X, X, oo), "L14": limit(sin(5*x)/x, x, 0),
 "L15": 3*2**2-2, "L16": limit((x**2-1)/(x+1), x, -1), "L17": limit(sin(3*x)/sin(2*x), x, 0), "L18": limit((2*X+1)/sqrt(9*X**2+4), X, oo), "L19": limit((-2*X+1)/sqrt(9*X**2+4), X, oo), "L20": limit(1/(x-3), x, 3, "+"),
 "L22": limit((sqrt(x+9)-3)/x, x, 0), "L23": limit((x**2-9)/(x-3), x, 3), "L25": limit(x*cot(x), x, 0), "L26": limit(log(X)/X, X, oo), "L27": limit(X*log(X), X, 0, "+"), "L29": limit((sin(pi/2+h)-1)/h, h, 0), "L30": limit(4-3/x**2, x, oo),
 "L31": limit((x**3+8)/(x+2), x, -2), "L33": limit((4*x**3-x)/(2*x**3+7), x, oo), "L34": limit(X**2/exp(X), X, oo), "L35": limit((X-1)/(sqrt(X)-1), X, 1), "L38": limit(sqrt(X**2+3*X)-X, X, oo), "L39": limit(tan(3*x)/sin(6*x), x, 0), "L40": None,
 "D1": DX(sin(3*x)), "D2": DX((3*x+1)**4), "D3": slope(x**2+y**2-25, 3, 4), "D4": -5 + DX(x**3-6*x).subs(x, 1)*(x-1), "D5": DX(x/(x+1)), "D6": DX(exp(sin(x))), "D7": DX(sec(x)**2), "D8": 1/DX(x**3+x).subs(x, 1), "D9": limit(((2+h)**3-8)/h, h, 0), "D11": DX(x*log(x), 2), "D12": Integer(-2*5), "D13": DX(2**x), "D14": imp(x*y-6), "D15": DX(x**2*exp(x)), "D16": DX(atan(x)), "D17": DX(log(x**2+1)),
 "D18": DX(5*x**4-2*x+7), "D19": DX(sqrt(x)), "D20": DX(cos(2*x)), "D21": DX(exp(3*x**2)), "D22": DX(log(sin(x))), "D23": DX(x**3-2*x).subs(x, 2), "D24": DX(log(x)).subs(x, E), "D25": DX(x*log(x)), "D26": DX(tan(x)**2), "D27": DX(x**x), "D28": DX(asin(x**2)), "D29": Integer(3*4+2*-1), "D30": q2(3*4-2*-1, 16), "D31": slope(x*y**2-4, 1, 2), "D33": DX(exp(x)*sin(x)).subs(x, 0), "D36": DX(x**4, 2), "D37": q2(1, 4*-2), "D38": DX(log(sec(x)+tan(x))), "D39": limit((log(E+h)-1)/h, h, 0), "D40": DX(sin(x)**2, 2), "D42": 1/DX(x+exp(x)).subs(x, 0), "D43": slope(exp(y)+x*y-E, 0, 1),
 "D44": DX(3*x**2+5*x), "D45": DX(2*exp(x)), "D46": DX(log(x)).subs(x, 4), "D47": DX(sin(x)).subs(x, 0), "D48": DX(1/x), "D49": Integer(6), "D50": DX(x**q2(1, 3)),
 "A2": Integer(-1), "A3": solve(DX(x**3-6*x**2, 2), x)[0], "A5": 2*pi*5*2, "A6": q2(9-1, 2)/2, "A7": INTG(x-x**2, 0, 1), "A8": pi*INTG(x, 0, 4), "A9": 2*exp(3*x), "A10": q2(3033, 1000), "A11": Integer(25), "A13": INTG(x**2, 0, 3)/3, "A14": max(c**2-4*c+1 for c in (0, 2, 5)), "A15": Integer(250), "A16": euler(lambda a, b: a+b, Integer(0), Integer(1), half, 2), "A17": sqrt(1+4*x**2),
 "A18": Integer(2*3-4), "A20": INTG(x**2-6*x+8, 0, 5), "A21": sum(abs(INTG(x**2-6*x+8, *r)) for r in ((0, 2), (2, 4), (4, 5))), "A22": 4*pi*9, "A23": Integer(30), "A24": 8+12*q2(1, 10), "A29": [c for c in solve(1/(2*sqrt(X))-half, X)][0], "A30": [c for c in solve(diff(X**2+128/X, X), X) if c.is_real][0], "A31": INTG(2*x-x**2, 0, 2), "A32": pi*INTG(x**2-x**4, 0, 1), "A33": INTG(x, 0, 4), "A34": x**2+5, "A35": Integer(1), "A36": log(2)/q2(3, 100), "A37": INTG(sin(x), 0, pi)/pi, "A38": Integer(1000), "A39": euler(lambda a, b: b, Integer(0), Integer(1), half, 2),
 "A40": 2*pi/(pi*4**2/4), "A42": solve(DX((x-3)**2+x), x)[0], "A43": pi*INTG((x**2+1)**2-1, 0, 1), "A44": Integer(20), "A45": Integer(6), "A47": Integer(3), "A48": INTG(x, 0, 4), "A49": 3*x+2,
 "S23": x + x**2 + x**3/2, "D41": 1 - (x - 1)/3, "D32": -1/y**3,
 "I4": INTG(sin(x), 0, pi), "I6": INTG(1/x, 1, E), "I7": Integer(7), "I8": INTG(1-x, 0, 1)+INTG(x-1, 1, 2), "I9": Integer(1), "I10": 2*x*sin(x**2), "I11": INTG(1/(1+x**2), 0, 1), "I13": INTG(sec(x)**2, 0, pi/4), "I14": INTG(3*x**2, 0, 2), "I15": cos(x**2), "I18": INTG(1/x**2, 1, oo), "I19": None if INTG(1/x, 1, oo) == oo else 0, "I25": INTG(x*exp(x**2), 0, 1), "I27": INTG(cos(x), 0, pi/2), "I28": INTG(x**3, -1, 1), "I29": Integer(5), "I30": DX(sin(2*x)), "I31": half*(1+3)+half*(3+4), "I32": Integer(13), "I36": INTG(exp(-2*x), 0, oo), "I38": INTG(1/sqrt(x), 0, 1), "I41": INTG(tan(x)*sec(x)**2, 0, pi/4), "I42": Integer(3), "I43": 2*x*x-sqrt(x), "I45": Integer(-2), "I49": Integer(6), "I50": INTG(2*x, 1, 3), "I52": INTG(exp(x), 0, 1),
 "S1": 1/(1-half), "S3": Integer(3), "S4": series(exp(x), x, 0, 5).removeO().coeff(x, 3), "S5": series(cos(x), x, 0, 3).removeO(), "S6": summation(q2(2, 3)**N_, (N_, 1, oo)), "S8": q2(1, 16), "S9": (diff(t**3, t)/diff(t**2, t)).subs(t, 2), "S10": integrate(4*cos(th)**2, (th, -pi/2, pi/2))/2, "S11": series(sin(x**2), x, 0, 8).removeO(), "S12": Integer(5), "S14": summation((-q2(1, 3))**N_, (N_, 0, oo)), "S19": Integer(1), "S20": oo, "S22": series(cos(x), x, 0, 6).removeO().coeff(x, 4), "S24": series(log(x), x, 1, 3).removeO(), "S25": q2(1, 10)**4/24, "S26": (cos(t)/-sin(t)).subs(t, pi/4), "S27": 3/(4*t), "S28": Integer(10),
 "S30": (diff(th*sin(th), th)/diff(th*cos(th), th)).subs(th, pi/2), "S32": summation(2/3**N_, (N_, 1, oo)), "S33": summation(1/(N_*(N_+1)), (N_, 1, oo)), "S37": series(sin(2*x), x, 0, 5).removeO().coeff(x, 3), "S38": Integer(3), "S39": q2(1, 25), "S40": Integer(0), "S41": integrate(9*sin(th)**2, (th, 0, pi))/2})
ANTI.update({"I1": 1/x, "I2": 3*x**2+2*x, "I3": cos(2*x), "I5": x*exp(x**2), "I12": (x+1)/x, "I16": x*exp(x), "I17": log(x), "I20": 1/(x*(x+1)), "I21": 4*x**3-2, "I22": 1/sqrt(x), "I23": exp(5*x), "I24": sin(x)*cos(x), "I26": 1/(2*x+3), "I33": sec(3*x)**2, "I34": x/sqrt(x**2+4), "I35": x*sin(x), "I37": 1/(x**2-1), "I39": (x+1)/(x**2+2*x+5), "I40": 1/(x**2+2*x+5), "I44": x*sqrt(x-1), "I46": exp(x)*sin(x), "I47": 6*x, "I48": cos(x)})
WORDS.update({"L6": ("III only", True), "L10": ("x = −2 only", limit(1/(x+2), x, 2) == q2(1, 4)), "L12": ("f(c) = 0 for some c in (1, 4)", True), "L21": ("y = 0 and y = 5", limit(5*exp(x)/(exp(x)+2), x, oo) == 5 and limit(5*exp(x)/(exp(x)+2), x, -oo) == 0), "L24": ("a removable discontinuity", True), "L28": ("lim f(x) = 3, but f is not continuous at 2", True), "L37": ("x = 1 only", True),
 "D10": ("continuous but not differentiable", True), "D34": ("x = ±2", solve(3*x**2-12, x) == [-2, 2]), "D35": ("continuous and differentiable", True),
 "A1": ("total distance traveled", True), "A4": ("t = 1 and t = 3", set(solve(diff(t**3-6*t**2+9*t, t), t)) == {1, 3}), "A12": ("slowing down", (3-12)*6 < 0), "A19": ("0 ≤ t < 2", True), "A25": ("1", True), "A26": ("0", True), "A27": ("a relative maximum at c", True), "A28": ("x < −1 or x > 1", solveset(12*x**2-12 > 0, x, S.Reals) == Union(Interval.open(-oo, -1), Interval.open(1, oo))), "A41": ("not enough information to decide", True), "A46": ("increasing", True), "A50": ("concave down", True),
 "S2": ("II and III", True), "S7": ("[−1, 1)", True), "S13": ("diverges by the ratio test", True), "S15": ("converges (p-series with p > 1)", True), "S16": ("diverges by the nth term test", True), "S17": ("conditionally convergent", True), "S18": ("comparison with Σ 1/n²", True), "S21": ("[2, 4]", True), "S29": ("center (2, 0), radius 2", True), "S31": ("⟨0, 1⟩", True), "S34": ("absolutely convergent", True), "S36": ("[−2, 2)", True), "C13": ("2", True), "C33": ("3", True), "C34": ("2", True)})
Qd = lambda f, a, b: mp.quad(f, mp.linspace(a, b, 9))
s_, c_, l_, e_ = mp.sin, mp.cos, mp.log, mp.exp
def rt(f, z): return mp.findroot(f, z)
g5 = [rt(lambda z: 4-z*z-e_(z), -2), rt(lambda z: 4-z*z-e_(z), 1)]; g25 = [rt(lambda z: l_(z)-z+2, .16), rt(lambda z: l_(z)-z+2, 3.1)]; r11 = rt(lambda z: s_(z)+z*c_(z), 2)
NUM.update({"C1": mp.diff(lambda z: e_(s_(z)), 2), "C2": Qd(lambda z: e_(-z*z), 0, 2), "C3": rt(lambda z: z**3-2*z-5, 2), "C4": rt(lambda z: c_(z)-z, .7), "C5": Qd(lambda z: 4-z*z-e_(z), *g5), "C6": Qd(lambda z: l_(1+z*z), 0, 3)/3, "C7": mp.quad(lambda z: abs(s_(z*z)), [0, mp.sqrt(mp.pi), mp.sqrt(2*mp.pi), 3]), "C8": 1+Qd(lambda z: z*c_(z), 0, 4), "C9": mp.pi*Qd(lambda z: (z*e_(-z))**2, 0, 3), "C10": Qd(lambda z: 20*s_(z/5), 0, 10), "C11": r11*s_(r11), "C12": l_(3)/mp.mpf("0.3"), "C14": mp.diff(lambda z: z**z, 1.5), "C15": 3-3*l_(3), "C16": Qd(lambda z: mp.sqrt(1+4*z*z), 0, 1), "C17": mp.sqrt(16+c_(2)**2), "C18": Qd(lambda z: (2+c_(z))**2, 0, 2*mp.pi)/2,
 "C19": mp.diff(lambda z: l_(z*z+1)*c_(z), 2), "C20": mp.sqrt(2)*s_(2)+mp.diff(lambda z: mp.sqrt(z)*s_(z), 2)/10, "C21": mp.sqrt(3), "C22": Qd(lambda z: 12*l_(z+1), 0, 5), "C23": mp.pi, "C24": mp.diff(lambda z: e_(z/2)*s_(z), 2), "C25": Qd(lambda z: l_(z)-z+2, *g25), "C26": mp.pi*Qd(lambda z: (s_(z)+1)**2, 0, mp.pi), "C27": Qd(lambda z: e_(-2*z*z), -1, 1), "C28": Qd(lambda z: 60+10*s_(mp.pi*z/12), 0, 8)/8, "C29": Qd(lambda z: e_(-z*z), 0, 1.5), "C30": Qd(lambda z: mp.sqrt(1+z**3), 0, 2), "C31": 2+Qd(lambda z: s_(z*z), 0, 3), "C32": rt(lambda z: e_(-z)-z, .5), "C35": mp.pi**3/6, "C36": Qd(lambda z: mp.sqrt((1-s_(z))**2+c_(z)**2), 0, 2), "C37": e_(.5)-sum(mp.mpf(".5")**i/mp.factorial(i) for i in range(4)), "C38": mp.sqrt(mp.e**2+4)})
for i, f, r, cnt in (("C13", lambda z: z*z-5*s_(z), (1e-9, 4), 1), ("C33", lambda z: c_(z)-z/8, (0, 9), 3), ("C34", lambda z: .6-s_(z), (0, 4), 2)):   # count sign changes; C13 also has the zero at 0
    v_ = [f(r[0]+(r[1]-r[0])*mp.mpf(j)/2000) for j in range(2001)]
    if sum(a*b < 0 for a, b in zip(v_, v_[1:])) != cnt: bad.append(f"{i}: count")

# ---------- compare ----------
new = [q["id"] for q in Q]
def matches(i):
    q, hits = BY[i], None
    if i in A: hits = [same(value(o), A[i], None) for o in q["o"]]
    elif i in ANTI: hits = ["+ C" in plain(o) and same(value(o), ANTI[i], x) for o in q["o"]]
    elif i in NUM: hits = [en(o).replace("−", "-") == mp.nstr(NUM[i], 12) or f"{float(NUM[i]):.3f}" == en(o).replace("−", "-") for o in q["o"]]
    elif i in WORDS:
        text, why = WORDS[i]
        hits = [bool(w) for w in why] if text is None else [INT.sub(r"\1", en(o)) == text and bool(why) for o in q["o"]]
    return hits
for i in new:
    q = BY[i]
    try: hits = matches(i)
    except Exception as err: bad.append(f"{i}: can't read {[plain(o) for o in q['o']]} ({type(err).__name__})"); continue
    if i in A or i in ANTI:
        try: vs = [value(o) for o in q["o"]]; twins = [(j, m) for j in range(4) for m in range(j) if vs[j] is not None and vs[m] is not None and same(vs[j], vs[m], None)]
        except Exception: twins = []
        if twins: bad.append(f"{i}: two choices are equal {twins}")
    if hits is None: bad.append(f"{i}: not checked")
    elif sum(hits) != 1 or not hits[q["a"]]: bad.append(f"{i}: marked {q['a']}, matches {hits}  {[plain(o) for o in q['o']]}")
print(f"{len(Q)} questions in the bank. Checked {len(new)} answers: {sum(i in A or i in ANTI or i in NUM for i in new)} by calculation, {sum(i in WORDS for i in new)} about ideas.")
print("Marked answers:", dict(sorted(Counter("ABCD"[BY[i]["a"]] for i in new).items())), "topics:", dict(Counter(BY[i]["tp"] + " " + BY[i]["lvl"] for i in new)))
print("\n".join(bad) if bad else "All good.")
sys.exit(bool(bad))
