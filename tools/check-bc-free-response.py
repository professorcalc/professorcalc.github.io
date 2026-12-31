"""Recomputes every answer of the BC free-response problems P16-P24 and checks that index.html says the same.
Run: python3 -I tools/check-bc-free-response.py   (needs sympy, mpmath)"""
import re, sys, pathlib
import mpmath as mp, sympy as sp
html = (pathlib.Path(__file__).resolve().parent.parent / "index.html").read_text(encoding="utf8")
start = html.find("// ===== BC free response, P16 to P24 =====")
if start < 0: sys.exit("BC problems not found in index.html")
sec = html[start:html.index("/* ---------- page logic ---------- */", start)]
P = {m[1]: m[2] for m in re.finditer(r'\{ id:"(P\d+)"(.*?)(?=\n \{ id:"P|\Z)', sec, re.S)}
bad, n = [], 0
def ok(pid, what, cond):
    global n; n += 1
    if not cond: bad.append(f"{pid}: {what}")
def num(pid, what, val, d=3):   # AP rule: three decimals
    s = f"{float(val):.{d}f}".replace("-", "−"); print(pid, what, s); ok(pid, f"{what} should be {s}", s in P.get(pid, ""))
def exact(pid, what, val, want, text):   # value computed == value written, and the page shows that text
    ok(pid, f"{what}: computed {val}, page says {text}", sp.simplify(val - want) == 0 and text in P.get(pid, ""))
x, t, th, C = sp.symbols("x t theta C", real=True); R = sp.Rational; e = sp.E

# P16 r = 1 + θ sin θ (calculator)
r = lambda q: 1 + q*mp.sin(q)
a, b = mp.findroot(lambda q: r(q)-2, 1.1), mp.findroot(lambda q: r(q)-2, 2.8); dr = lambda q: mp.sin(q)+q*mp.cos(q); m = mp.findroot(dr, 2)
num("P16","area",mp.quad(lambda q:r(q)**2/2,[0,mp.pi])); num("P16","meet 1",a); num("P16","meet 2",b)
num("P16","outside circle",mp.quad(lambda q:(r(q)**2-4)/2,[a,b])); num("P16","dr at 2.5",dr(2.5)); num("P16","farthest θ",m); num("P16","farthest r",r(m))
ok("P16","r is above 2 only between the crossings", all((r(q)>2)==(a<q<b) for q in mp.linspace(0,mp.pi,400)))
# P17 cardioid
rr = 2+2*sp.sin(th); X, Y = rr*sp.cos(th), rr*sp.sin(th)
exact("P17","area",sp.integrate(rr**2,(th,0,2*sp.pi))/2,6*sp.pi,"6π"); exact("P17","slope",(sp.diff(Y,th)/sp.diff(X,th)).subs(th,0),1,"${y} = ${x} − 2")
ok("P17","crossings", rr.subs(th,sp.pi/6)==3 and rr.subs(th,5*sp.pi/6)==3)
# P18 drone
xp, yp = lambda q: mp.sqrt(q**3+1), lambda q: 5*mp.cos(0.8*q); T = mp.findroot(yp,2); sd = lambda q: mp.sqrt(xp(q)**2+yp(q)**2)
num("P18","speed",sd(1)); num("P18","time",T); num("P18","x",mp.quad(xp,[0,T])); num("P18","y",10+mp.quad(yp,[0,T])); num("P18","distance",mp.quad(sd,[0,1,2,3]))
# P19 dy/dx = x y^2, y(0) = 1
F = 2/(2-x**2); ok("P19","solution", sp.simplify(sp.diff(F,x)-x*F**2)==0 and F.subs(x,0)==1)
y0, x0 = R(1), R(0)
for _ in range(2): y0, x0 = y0+R(1,2)*x0*y0**2, x0+R(1,2)
exact("P19","Euler",y0,R(5,4),"1.25"); ok("P19","second derivative", sp.simplify(sp.diff(F,x,2)-(F**2+2*x**2*F**3))==0)
# P20 logistic, then Y' = (400 - Y)/5
Q = sp.symbols("Q"); g = Q/5*(1-Q/400); exact("P20","fastest",sp.solve(sp.diff(g,Q),Q)[0],200,"200"); exact("P20","rate",g.subs(Q,200),20,"= 20")
exact("P20","second derivative",(sp.diff(g,Q)*g).subs(Q,100),R(3,2),"1.5"); Yt = 400-300*sp.exp(-t/5); ok("P20","solution", sp.simplify(sp.diff(Yt,t)-(400-Yt)/5)==0 and Yt.subs(t,0)==100)
# P21 sum (x+1)^n / (n^2 2^n)
k = sp.symbols("k", integer=True, positive=True); c = 1/(k**2*2**k)
ok("P21","radius", sp.limit(sp.simplify(c/c.subs(k,k+1)),k,sp.oo)==2); exact("P21","third derivative",6*c.subs(k,3),R(1,12),"= ${fr(\"1\",\"12\")}")
ok("P21","f′ terms", [j*c.subs(k,j) for j in (1,2,3)]==[R(1,2),R(1,8),R(1,24)]); ok("P21","f′ at 1", all(sp.simplify(j*c.subs(k,j)*2**(j-1)-R(1,2*j))==0 for j in range(1,9)))
# P22 x ln(1 + x^2)
G = x*sp.log(1+x**2); ok("P22","series", sp.series(G,x,0,9).removeO()==x**3-x**5/2+x**7/3)
exact("P22","fifth derivative",sp.diff(G,x,5).subs(x,0),-60,"−60"); exact("P22","limit",sp.limit((G-x**3)/x**5,x,0),-R(1,2),"−${fr(\"1\",\"2\")}")
ap = sp.integrate(x**3-x**5/2,(x,0,R(1,2))); exact("P22","integral",ap,R(11,768),'fr("11","768")'); ok("P22","error", abs(sp.N(sp.integrate(G,(x,0,R(1,2)))-ap))<1/6144)
# P23 x e^(-x/2)
h = x*sp.exp(-x/2); exact("P23","area",sp.integrate(h,(x,0,sp.oo)),4,"= 4"); exact("P23","volume",sp.pi*sp.integrate(h**2,(x,0,sp.oo)),2*sp.pi,"2π")
ok("P23","antiderivatives", sp.simplify(sp.diff(-2*(x+2)*sp.exp(-x/2),x)-h)==0 and sp.simplify(sp.diff(-(x**2+2*x+2)*sp.exp(-x),x)-h**2)==0); ok("P23","f′", sp.simplify(sp.diff(h,x)-sp.exp(-x/2)*(1-x/2))==0)
# P24 x = t^3 - 3t, y = 3t^2
X, Y = t**3-3*t, 3*t**2; s = sp.diff(Y,t)/sp.diff(X,t)
exact("P24","slope",s.subs(t,2),R(4,3),'fr("4","3")'); ok("P24","points", [(X.subs(t,q),Y.subs(t,q)) for q in (2,1,-1)]==[(2,12),(-2,3),(2,3)])
ok("P24","speed", sp.expand(sp.diff(X,t)**2+sp.diff(Y,t)**2-(3*t**2+3)**2)==0); exact("P24","length",sp.integrate(3*t**2+3,(t,0,2)),14,"= 14")
exact("P24","second derivative",(sp.diff(s,t)/sp.diff(X,t)).subs(t,2),-R(10,81),'fr("10","81")')
# points: each part's rubric adds to its pts, each problem to 9
for pid in [f"P{i}" for i in range(16,25)]:
    body = P.get(pid,""); parts = re.split(r"\n    \{ pts:", body)[1:]; tot = 0
    for q in parts:
        pts = int(q[0]); got = sum(int(z) for z in re.findall(r"\[(\d),N\(", q[q.index("rub:"):])); tot += pts; ok(pid, f"rubric adds to {got}, not {pts}", got == pts)
    ok(pid, f"total is {tot}, not 9", tot == 9)
print("\n".join(bad) if bad else f"{n} checks passed"); sys.exit(1 if bad else 0)
