/* =========================================================
   FULL MOCK EXAM (Calculus AB and BC)
   Loaded by index.html only when a student opens the full mock exam.
   Uses the helpers and the full-screen test mode defined there.

   Format: May 2027 exam, from College Board's "Clarifications Effective Fall 2026"
     Section I  Part A  29 multiple choice, 62 min, no calculator
                Part B  13 multiple choice, 38 min, graphing calculator
     Section II Part A   2 free response, 30 min, graphing calculator
                Part B   4 free response, 60 min, no calculator
   Each section is half of the score. All questions here are original.
   Every answer is checked by tools/check-mock-exam.py.
   ========================================================= */
(() => {
const sup = (s, p) => `${s}<sup>${p}</sup>`;
const x2 = sup(x, 2), x3 = sup(x, 3), nn = v("n"), kk = v("k"), hh = v("h"), PP = v("P"), HH = v("H"), LL = v("L");
const vv = v("v"), fp = `${f}′`, fpp = `${f}″`, eu = p => sup(e, p);
const cap = (en, mn) => L(N(en, mn));

/* ---------- figures ---------- */
const lineThrough = pts => q => { for (let i = 1; i < pts.length; i++) if (q <= pts[i][0]) { const [a0, b0] = pts[i - 1], [a1, b1] = pts[i]; return b0 + (b1 - b0) * (q - a0) / (a1 - a0); } return pts[pts.length - 1][1]; };
const PTS_MC = [[0, -2], [2, 2], [4, 0], [5, 1], [6, -1]], PTS_FR = [[-2, -2], [0, 2], [4, -2], [6, 0]];
const zig = (pts, xr, yr, caption) => plotFig({ xr, yr, w: 480, h: 280, curves: pts.slice(1).map((p, i) => ({ f: lineThrough(pts), a: pts[i][0], b: p[0] })), dots: pts, caption, alt: `${caption}: ${cap("straight segments through the points", "дараах цэгүүдийг холбосон хэрчмүүд:")} ${pts.map(([a, b]) => `(${a}, ${b})`.replace(/-/g, "−")).join(", ")}` });
function slopeFig(){
  const S = 44, X = q => 24 + (q + 3) * S, Y = q => 24 + (3 - q) * S; let g = "";
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const m = i - j, c = 13 / Math.hypot(1, m);
    g += `<line x1="${(X(i) - c).toFixed(1)}" y1="${(Y(j) + c * m).toFixed(1)}" x2="${(X(i) + c).toFixed(1)}" y2="${(Y(j) - c * m).toFixed(1)}" stroke="#9C2F2F" stroke-width="2.2"/>`;
  }
  g = `<line x1="${X(-3) - 14}" y1="${Y(0)}" x2="${X(3) + 14}" y2="${Y(0)}" class="fa"/><line x1="${X(0)}" y1="${Y(3) - 14}" x2="${X(0)}" y2="${Y(-3) + 14}" class="fa"/>` + g;
  [-3, -2, -1, 1, 2, 3].forEach(i => g += `<text x="${X(i)}" y="${Y(0) + 17}" class="ft">${i}</text><text x="${X(0) - 9}" y="${Y(i) + 4}" class="ft" text-anchor="end">${i}</text>`);
  return `<figure class="frfig"><svg class="frsvg fm-slope" viewBox="0 0 ${X(3) + 24} ${Y(-3) + 24}" role="img" aria-label="${cap("Slope field for x and y from −3 to 3. The segments are flat along the line y = x. They rise more steeply the farther they are below that line, and fall more steeply the farther they are above it.", "Налалтын талбар, x ба y нь −3-аас 3 хүртэл. y = x шулууны дагуу хэрчмүүд хэвтээ. Шулуунаас доош холдох тусам улам эгц өгсөж, дээш холдох тусам улам эгц уруудна.")}">${g}</svg></figure>`;
}

/* ---------- multiple choice ----------
   [id, part, level, topic, question, choices, index of the answer, explanation]
   part: A = no calculator, B = calculator.  level: S = on both exams, AB or BC = that exam only */
const EASY = new Set(["M2","M3","M9","M13","M19","M27","M36","M41","M45","M48","M54","M55"]);
const HARD = new Set(["M7","M10","M14","M29","M30","M34","M35","M42","M46","M51","M53","M57"]);
const MC = [
 // ===== Part A, both exams =====
 ["M1","A","S","limits", `${lim("x→4")} ${fr(`${rt(`${x} + 5`)} − 3`, `${x} − 4`)} =`, ["0", fr("1","6"), fr("1","3"), DNE], 1,
  N("Multiply top and bottom by √(x + 5) + 3. The fraction becomes 1/(√(x + 5) + 3), which goes to 1/6.","Хүртвэр, хуваарийг √(x + 5) + 3-аар үржүүл. Бутархай 1/(√(x + 5) + 3) болж, 1/6 руу тэмүүлнэ.")],
 ["M2","A","S","limits", N(`Selected values of ${f} are shown. Which conclusion do the values best support?`,`${f} функцийн зарим утгыг үзүүлэв. Эдгээр утга аль дүгнэлтийг хамгийн сайн дэмжих вэ?`), 
  [N(`${lim("x→2")} ${f}(${x}) = 7, and ${f} is continuous at ${x} = 2.`,`${lim("x→2")} ${f}(${x}) = 7 бөгөөд ${f} нь ${x} = 2 дээр тасралтгүй.`), N(`${lim("x→2")} ${f}(${x}) = 5, and ${f} is continuous at ${x} = 2.`,`${lim("x→2")} ${f}(${x}) = 5 бөгөөд ${f} нь ${x} = 2 дээр тасралтгүй.`), N(`${lim("x→2")} ${f}(${x}) = 5, and ${f} is not continuous at ${x} = 2.`,`${lim("x→2")} ${f}(${x}) = 5 бөгөөд ${f} нь ${x} = 2 дээр тасралттай.`), N(`${lim("x→2")} ${f}(${x}) does not exist.`,`${lim("x→2")} ${f}(${x}) оршин байхгүй.`)], 2,
  N("From both sides the values approach 5, but f(2) = 7. The limit exists and doesn’t match the value, so f isn’t continuous there.","Хоёр талаас утгууд 5 руу ойртох ч f(2) = 7. Хязгаар оршин байгаа ч утгатайгаа таарахгүй тул f тэнд тасралтгүй биш."),
  () => tbl([x, `${f}(${x})`], [["1.9","1.99","1.999","2","2.001","2.01","2.1"],["4.8","4.98","4.998","7","5.002","5.02","5.2"]])],
 ["M3","A","S","derivatives", N(`${f}(3) = 2, ${fp}(3) = −1, ${g}(3) = 4 and ${g}′(3) = 5. If ${hh}(${x}) = ${fr(`${f}(${x})`,`${g}(${x})`)}, then ${hh}′(3) =`,`${f}(3) = 2, ${fp}(3) = −1, ${g}(3) = 4, ${g}′(3) = 5. Хэрэв ${hh}(${x}) = ${fr(`${f}(${x})`,`${g}(${x})`)} бол ${hh}′(3) =`), ["−"+fr("7","8"), "−"+fr("1","5"), fr("3","8"), fr("7","8")], 0,
  N("Quotient rule: (f′g − fg′)/g² = ((−1)(4) − (2)(5))/16 = −14/16 = −7/8.","Ноогдворын дүрэм: (f′g − fg′)/g² = ((−1)(4) − (2)(5))/16 = −14/16 = −7/8.")],
 ["M4","A","S","derivatives", `${D()} sin<sup>3</sup>(4${x}) =`, [`3 sin<sup>2</sup>(4${x})`, `12 cos<sup>2</sup>(4${x})`, `3 sin<sup>2</sup>(4${x}) cos(4${x})`, `12 sin<sup>2</sup>(4${x}) cos(4${x})`], 3,
  N("Use the chain rule twice: 3 sin²(4x), times cos(4x), times 4.","Гинжин дүрмийг хоёр удаа хэрэглэ: 3 sin²(4x), үржих нь cos(4x), үржих нь 4.")],
 ["M5","A","S","derivatives", N(`If ${x2}${y} + ${sup(y,3)} = 10, then ${dydx} at the point (1, 2) is`,`Хэрэв ${x2}${y} + ${sup(y,3)} = 10 бол (1, 2) цэг дээрх ${dydx}`), ["−4", "−"+fr("4","13"), fr("4","13"), fr("6","13")], 1,
  N("Differentiate: 2xy + x²y′ + 3y²y′ = 0. At (1, 2): 4 + y′ + 12y′ = 0, so y′ = −4/13.","Дифференциалчил: 2xy + x²y′ + 3y²y′ = 0. (1, 2) дээр 4 + y′ + 12y′ = 0 тул y′ = −4/13.")],
 ["M6","A","S","derivatives", N(`${f} is differentiable and increasing, with ${f}(2) = 5, ${fp}(2) = 3, ${f}(5) = 9 and ${fp}(5) = 4. If ${g} is the inverse of ${f}, then ${g}′(5) =`,`${f} дифференциалчлагдах, өсөх функц бөгөөд ${f}(2) = 5, ${fp}(2) = 3, ${f}(5) = 9, ${fp}(5) = 4. Хэрэв ${g} нь ${f}-ийн урвуу бол ${g}′(5) =`), [fr("1","9"), fr("1","4"), fr("1","3"), "4"], 2,
  N("Since f(2) = 5, g(5) = 2. Then g′(5) = 1/f′(2) = 1/3. The values at x = 5 aren’t needed.","f(2) = 5 тул g(5) = 2. Тэгвэл g′(5) = 1/f′(2) = 1/3. x = 5 дээрх утгууд хэрэггүй.")],
 ["M7","A","S","applications", N(`A particle moves along the ${x}-axis with position ${x}(${tt}) = ${sup(tt,3)} − 6${sup(tt,2)} + 9${tt} + 2 for ${tt} ≥ 0. When is its speed increasing?`,`Бөөм ${x} тэнхлэгийн дагуу ${x}(${tt}) = ${sup(tt,3)} − 6${sup(tt,2)} + 9${tt} + 2 байрлалтай хөдөлнө (${tt} ≥ 0). Хурдны хэмжээ хэзээ өсөх вэ?`), [N(`0 < ${tt} < 1 and 2 < ${tt} < 3`,`0 < ${tt} < 1 ба 2 < ${tt} < 3`), N(`0 < ${tt} < 1 and ${tt} > 3`,`0 < ${tt} < 1 ба ${tt} > 3`), N(`1 < ${tt} < 2 and ${tt} > 3`,`1 < ${tt} < 2 ба ${tt} > 3`), N(`${tt} > 2 only`,`зөвхөн ${tt} > 2`)], 2,
  N("v = 3(t − 1)(t − 3) and a = 6(t − 2). Speed increases where v and a have the same sign: both negative on (1, 2), both positive for t > 3.","v = 3(t − 1)(t − 3), a = 6(t − 2). v ба a ижил тэмдэгтэй үед хурдны хэмжээ өснө: (1, 2) дээр хоёулаа сөрөг, t > 3 үед хоёулаа эерэг.")],
 ["M8","A","S","applications", N("The length of a rectangle increases at 3 cm/s while its width decreases at 2 cm/s. When the length is 12 cm and the width is 5 cm, how fast is the diagonal changing?","Тэгш өнцөгтийн урт секундэд 3 см-ээр нэмэгдэж, өргөн нь секундэд 2 см-ээр багасна. Урт нь 12 см, өргөн нь 5 см байх үед диагональ ямар хурдтай өөрчлөгдөх вэ?"), [N("1 cm/s","1 см/с"), N("2 cm/s","2 см/с"), N(`${fr("46","13")} cm/s`,`${fr("46","13")} см/с`), N("26 cm/s","26 см/с")], 1,
  N("The diagonal is 13. From d² = l² + w²: 13d′ = 12(3) + 5(−2) = 26, so d′ = 2.","Диагональ 13. d² = l² + w²-аас 13d′ = 12(3) + 5(−2) = 26 тул d′ = 2.")],
 ["M9","A","S","applications", N(`What value of ${v("c")} satisfies the Mean Value Theorem for ${f}(${x}) = ${x3} − 3${x} on [0, 3]?`,`[0, 3] дээр ${f}(${x}) = ${x3} − 3${x} функцийн хувьд дундаж утгын теоремыг хангах ${v("c")} аль нь вэ?`), ["1", fr("3","2"), rt("3"), "2"], 2,
  N("The average rate is (18 − 0)/3 = 6. Solve 3c² − 3 = 6: c² = 3, so c = √3.","Дундаж хурд (18 − 0)/3 = 6. 3c² − 3 = 6-г бодвол c² = 3 тул c = √3.")],
 ["M10","A","S","applications", N(`The graph of ${fp}, the derivative of ${f}, is shown for 0 ≤ ${x} ≤ 6. How many points of inflection does the graph of ${f} have for 0 < ${x} < 6?`,`${f}-ийн уламжлал ${fp}-ийн графикийг 0 ≤ ${x} ≤ 6 үед үзүүлэв. 0 < ${x} < 6 үед ${f}-ийн график хэдэн гулзайлтын цэгтэй вэ?`), ["1","2","3","4"], 2,
  N("f has an inflection point where f′ switches between increasing and decreasing: at x = 2, 4 and 5.","f′ өсөхөөс буурах эсвэл буурахаас өсөхөд шилжих цэгт f гулзайлтын цэгтэй: x = 2, 4, 5."),
  () => zig(PTS_MC, [-0.5, 6.5], [-3, 3], cap("Graph of f′","f′-ийн график"))],
 ["M11","A","S","applications", N(`The absolute maximum value of ${f}(${x}) = ${x3} − 3${x2} − 9${x} + 5 on [−2, 6] is`,`[−2, 6] дээрх ${f}(${x}) = ${x3} − 3${x2} − 9${x} + 5 функцийн абсолют максимум утга`), ["3","5","10","59"], 3,
  N("f′ = 3(x − 3)(x + 1). Compare f(−2) = 3, f(−1) = 10, f(3) = −22 and f(6) = 59. The endpoint wins; 10 is only a relative maximum.","f′ = 3(x − 3)(x + 1). f(−2) = 3, f(−1) = 10, f(3) = −22, f(6) = 59-ийг харьцуул. Төгсгөлийн цэг дээр хамгийн их; 10 нь зөвхөн локал максимум.")],
 ["M12","A","S","integrals", `${D()} ${I("1",x2)} ${rt(`${sup(tt,3)} + 1`)} ${dx("t")} =`, [`${rt(`${x3} + 1`)}`, `${rt(`${sup(x,6)} + 1`)}`, `2${x}${rt(`${x3} + 1`)}`, `2${x}${rt(`${sup(x,6)} + 1`)}`], 3,
  N("Replace t with x², then multiply by the derivative of x²: √((x²)³ + 1) · 2x.","t-г x²-аар орлуулж, x²-ийн уламжлалаар үржүүл: √((x²)³ + 1) · 2x.")],
 ["M13","A","S","integrals", `${I("0",rt("5"))} ${fr(x, rt(`${x2} + 4`))} ${dx()} =`, ["1", fr("3","2"), "2", "3"], 0,
  N("With u = x² + 4, the antiderivative is √(x² + 4). So 3 − 2 = 1.","u = x² + 4 гэвэл эх функц нь √(x² + 4). Иймд 3 − 2 = 1.")],
 ["M14","A","S","integrals", N(`${lim("n→∞")} ${S("k=1",nn)} ${sup(`(2 + ${fr(`3${kk}`,nn)})`,2)} · ${fr("3",nn)} is equal to`,`${lim("n→∞")} ${S("k=1",nn)} ${sup(`(2 + ${fr(`3${kk}`,nn)})`,2)} · ${fr("3",nn)} нь аль нь вэ?`), [`${I("2","5")} ${x2} ${dx()}`, `${I("0","3")} ${x2} ${dx()}`, `${I("0","1")} (2 + 3${x})<sup>2</sup> ${dx()}`, `${I("2","5")} (2 + ${x})<sup>2</sup> ${dx()}`], 0,
  N("Each width is 3/n, and the sample points 2 + 3k/n run from 2 to 5. The function being summed is x².","Хэсэг бүрийн өргөн 3/n, цэгүүд 2 + 3k/n нь 2-оос 5 хүртэл явна. Нийлбэрчилж буй функц нь x².")],
 ["M15","A","S","applications", N("Which differential equation has the slope field shown?","Үзүүлсэн налалтын талбар аль дифференциал тэгшитгэлийнх вэ?"), [`${dydx} = ${x} − ${y}`, `${dydx} = ${x} + ${y}`, `${dydx} = ${y} − ${x}`, `${dydx} = ${x}${y}`], 0,
  N("The segments are flat along the line y = x, and slopes are positive below it, where x > y. That matches x − y.","y = x шулууны дагуу хэрчмүүд хэвтээ, түүний доор (x > y) налалт эерэг. Энэ нь x − y-тэй таарна."),
  slopeFig],
 ["M16","A","S","applications", N(`If ${dydx} = 2${x}${sup(y,2)} and ${y}(0) = ${fr("1","2")}, then ${y}(1) =`,`Хэрэв ${dydx} = 2${x}${sup(y,2)}, ${y}(0) = ${fr("1","2")} бол ${y}(1) =`), ["−1", fr("1","3"), "1", fr("3","2")], 2,
  N("Separate: −1/y = x² + C, and C = −2. So y = 1/(2 − x²), and y(1) = 1.","Хувьсагчийг салга: −1/y = x² + C, C = −2. Тэгэхээр y = 1/(2 − x²), y(1) = 1.")],
 // ===== Part A, AB only =====
 ["M17","A","AB","limits", `${lim("x→−∞")} ${fr(rt(`9${x2} + 4`),`2${x} − 1`)} =`, ["−"+fr("9","2"), "−"+fr("3","2"), fr("3","2"), "∞"], 1,
  N("For large negative x, √(9x² + 4) behaves like 3|x| = −3x. So the limit is −3x/(2x) = −3/2.","x маш том сөрөг үед √(9x² + 4) нь 3|x| = −3x шиг болно. Иймд хязгаар −3x/(2x) = −3/2.")],
 ["M18","A","AB","limits", N(`Which statement about ${f}(${x}) = ${fr(`${x2} − ${x} − 6`,`${x2} − 9`)} is true?`,`${f}(${x}) = ${fr(`${x2} − ${x} − 6`,`${x2} − 9`)} функцийн тухай аль нь үнэн бэ?`),
  [N(`It has vertical asymptotes at ${x} = 3 and ${x} = −3.`,`${x} = 3 ба ${x} = −3 дээр босоо асимптоттой.`), N(`It has a removable discontinuity at ${x} = 3 and a vertical asymptote at ${x} = −3.`,`${x} = 3 дээр арилгаж болох тасралттай, ${x} = −3 дээр босоо асимптоттой.`), N(`It has a vertical asymptote at ${x} = 3 and a removable discontinuity at ${x} = −3.`,`${x} = 3 дээр босоо асимптоттой, ${x} = −3 дээр арилгаж болох тасралттай.`), N(`It has removable discontinuities at ${x} = 3 and ${x} = −3.`,`${x} = 3 ба ${x} = −3 дээр арилгаж болох тасралттай.`)], 1,
  N("It factors as (x − 3)(x + 2)/((x − 3)(x + 3)). The x − 3 cancels and leaves a hole at 3; x + 3 stays in the bottom, so −3 is an asymptote.","Үржигдэхүүнд задалбал (x − 3)(x + 2)/((x − 3)(x + 3)). x − 3 хураагдаж 3 дээр нүх үлдэнэ; x + 3 хуваарьт үлдэх тул −3 дээр асимптот.")],
 ["M19","A","AB","derivatives", `${lim("h→0")} ${fr(`(2 + ${hh})<sup>5</sup> − 32`,hh)} =`, ["0","16","32","80"], 3,
  N("This is the derivative of x⁵ at x = 2: 5 · 2⁴ = 80.","Энэ нь x = 2 дээрх x⁵-ийн уламжлал: 5 · 2⁴ = 80.")],
 ["M20","A","AB","derivatives", N(`${f}(${x}) = ${v("a")}${x2} + ${x} for ${x} < 1 and ${f}(${x}) = ${v("b")}${x} − 2 for ${x} ≥ 1. If ${f} is differentiable at ${x} = 1, then ${v("a")} =`,`${x} < 1 үед ${f}(${x}) = ${v("a")}${x2} + ${x}, ${x} ≥ 1 үед ${f}(${x}) = ${v("b")}${x} − 2. Хэрэв ${f} нь ${x} = 1 дээр дифференциалчлагдах бол ${v("a")} =`), ["1","2","3","5"], 1,
  N("Continuity: a + 1 = b − 2. Equal slopes: 2a + 1 = b. Together a = 2 and b = 5.","Тасралтгүй: a + 1 = b − 2. Налалт тэнцүү: 2a + 1 = b. Хоёроос a = 2, b = 5.")],
 ["M21","A","AB","derivatives", `${D()} arctan(${eu(`2${x}`)}) =`, [fr(`2${eu(`2${x}`)}`,`1 + ${eu(`4${x}`)}`), fr(eu(`2${x}`),`1 + ${eu(`4${x}`)}`), fr("1",`1 + ${eu(`4${x}`)}`), fr(`2${eu(`2${x}`)}`,rt(`1 − ${eu(`4${x}`)}`))], 0,
  N("The derivative of arctan u is u′/(1 + u²). Here u′ = 2e^(2x) and u² = e^(4x).","arctan u-ийн уламжлал u′/(1 + u²). Энд u′ = 2e^(2x), u² = e^(4x).")],
 ["M22","A","AB","applications", `${lim("x→0")} ${fr(`${eu(`3${x}`)} − 1 − 3${x}`,x2)} =`, ["0", fr("3","2"), "3", fr("9","2")], 3,
  N("It’s 0/0, so use L’Hôpital twice: (3e^(3x) − 3)/(2x), then 9e^(3x)/2, which goes to 9/2.","0/0 хэлбэр тул Лопиталийн дүрмийг хоёр удаа хэрэглэ: (3e^(3x) − 3)/(2x), дараа нь 9e^(3x)/2 → 9/2.")],
 ["M23","A","AB","applications", N(`${f}(3) = 4, ${fp}(3) = −2, and ${fpp}(${x}) > 0 for all ${x}. The tangent line at ${x} = 3 gives which approximation of ${f}(3.1)?`,`${f}(3) = 4, ${fp}(3) = −2, бүх ${x}-д ${fpp}(${x}) > 0. ${x} = 3 дээрх шүргэгч ${f}(3.1)-ийн ямар ойролцоо утга өгөх вэ?`), [N("3.8, an underestimate","3.8, жинхэнэ утгаас бага"), N("3.8, an overestimate","3.8, жинхэнэ утгаас их"), N("4.2, an underestimate","4.2, жинхэнэ утгаас бага"), N("4.2, an overestimate","4.2, жинхэнэ утгаас их")], 0,
  N("4 + (−2)(0.1) = 3.8. Since f″ > 0, the graph curves up above its tangent line, so 3.8 is too low.","4 + (−2)(0.1) = 3.8. f″ > 0 тул график шүргэгчийнхээ дээр орших бөгөөд 3.8 нь жинхэнэ утгаас бага.")],
 ["M24","A","AB","applications", N(`If ${fpp}(${x}) = ${x2}(${x} − 3)(${x} + 1), then the graph of ${f} has points of inflection at ${x} =`,`Хэрэв ${fpp}(${x}) = ${x2}(${x} − 3)(${x} + 1) бол ${f}-ийн график гулзайлтын цэгтэй байх ${x}`), [N("−1 only","зөвхөн −1"), N("0 and 3 only","зөвхөн 0 ба 3"), N("−1, 0 and 3","−1, 0 ба 3"), N("−1 and 3 only","зөвхөн −1 ба 3")], 3,
  N("f″ changes sign at −1 and 3. At 0 the factor x² touches zero without changing sign, so there’s no inflection point.","f″ нь −1 ба 3 дээр тэмдгээ солино. 0 дээр x² үржигдэхүүн тэг болох ч тэмдэг солигдохгүй тул гулзайлтын цэг биш.")],
 ["M25","A","AB","applications", N(`A rectangle has its base on the ${x}-axis and its two upper corners on the parabola ${y} = 27 − ${x2}. The largest possible area is`,`Тэгш өнцөгтийн суурь ${x} тэнхлэг дээр, дээд хоёр орой нь ${y} = 27 − ${x2} парабол дээр оршино. Хамгийн их талбай нь`), ["54","81","108","162"], 2,
  N("A = 2x(27 − x²), so A′ = 54 − 6x² = 0 at x = 3. The area is 6 · 18 = 108.","A = 2x(27 − x²), A′ = 54 − 6x² = 0 нь x = 3 дээр. Талбай 6 · 18 = 108.")],
 ["M26","A","AB","integrals", N(`If ${I("1","5")} ${f}(${x}) ${dx()} = 8 and ${I("3","5")} ${f}(${x}) ${dx()} = 11, then ${I("1","3")} (2${f}(${x}) + 3) ${dx()} =`,`Хэрэв ${I("1","5")} ${f}(${x}) ${dx()} = 8, ${I("3","5")} ${f}(${x}) ${dx()} = 11 бол ${I("1","3")} (2${f}(${x}) + 3) ${dx()} =`), ["−6","−3","0","12"], 2,
  N("∫₁³ f = 8 − 11 = −3. Then 2(−3) + 3(2) = 0.","∫₁³ f = 8 − 11 = −3. Тэгвэл 2(−3) + 3(2) = 0.")],
 ["M27","A","AB","integrals", `${I()} ${fr("1",rt(`9 − ${x2}`))} ${dx()} =`, [`arcsin ${fr(x,"3")} + ${C}`, `${fr("1","3")} arcsin ${fr(x,"3")} + ${C}`, `${fr("1","3")} arctan ${fr(x,"3")} + ${C}`, `2${rt(`9 − ${x2}`)} + ${C}`], 0,
  N("This is the arcsin form with a = 3. Unlike arctan, there’s no extra 1/3 in front.","Энэ нь a = 3 байх arcsin хэлбэр. arctan-аас ялгаатай нь урдаа 1/3 авахгүй.")],
 ["M28","A","AB","applications", N(`The base of a solid is the region between ${y} = 4 − ${x2} and the ${x}-axis. Cross sections perpendicular to the ${x}-axis are squares. The volume is`,`Биетийн суурь нь ${y} = 4 − ${x2} ба ${x} тэнхлэгийн хоорондох муж. ${x} тэнхлэгт перпендикуляр огтлолууд нь квадрат. Эзлэхүүн нь`), [`${I("−2","2")} (4 − ${x2}) ${dx()}`, `${I("−2","2")} (4 − ${x2})<sup>2</sup> ${dx()}`, `π ${I("−2","2")} (4 − ${x2})<sup>2</sup> ${dx()}`, `${I("0","4")} (4 − ${x2})<sup>2</sup> ${dx()}`], 1,
  N("Each square has side 4 − x² and area (4 − x²)². Add them up from x = −2 to 2. There’s no π because the slices aren’t circles.","Квадрат бүрийн тал 4 − x², талбай (4 − x²)². x = −2-оос 2 хүртэл нэм. Огтлол нь дугуй биш тул π байхгүй.")],
 ["M29","A","AB","applications", N(`The region between ${y} = 2${x} and ${y} = ${x2} is revolved about the line ${y} = −2. The volume is`,`${y} = 2${x} ба ${y} = ${x2}-ийн хоорондох мужийг ${y} = −2 шулууныг тойруулан эргүүлэв. Эзлэхүүн нь`), [`π ${I("0","2")} (2${x} − ${x2} + 2)<sup>2</sup> ${dx()}`, `π ${I("0","2")} [(2${x} − 2)<sup>2</sup> − (${x2} − 2)<sup>2</sup>] ${dx()}`, `π ${I("0","2")} [(${x2} + 2)<sup>2</sup> − (2${x} + 2)<sup>2</sup>] ${dx()}`, `π ${I("0","2")} [(2${x} + 2)<sup>2</sup> − (${x2} + 2)<sup>2</sup>] ${dx()}`], 3,
  N("Radii are measured from y = −2, so add 2 to each curve. The line 2x is farther out on [0, 2].","Радиусыг y = −2-оос хэмжих тул муруй бүр дээр 2 нэм. [0, 2] дээр 2x шулуун илүү хол оршино.")],
 // ===== Part A, BC only =====
 ["M30","A","BC","integrals", `${I("1",e)} ${x2} ln ${x} ${dx()} =`, [fr(`2${eu(3)} − 1`,"9"), fr(`2${eu(3)} + 1`,"9"), fr(eu(3),"3"), fr(`4${eu(3)} − 1`,"9")], 1,
  N("By parts with u = ln x: (x³/3) ln x − x³/9. From 1 to e that’s e³/3 − e³/9 + 1/9 = (2e³ + 1)/9.","u = ln x гэж хэсэгчлэн: (x³/3) ln x − x³/9. 1-ээс e хүртэл e³/3 − e³/9 + 1/9 = (2e³ + 1)/9.")],
 ["M31","A","BC","integrals", `${I("0","∞")} ${fr(x,`(${x2} + 1)<sup>2</sup>`)} ${dx()} =`, [fr("1","4"), fr("1","2"), "1", N("The integral diverges.","Интеграл задарна.")], 1,
  N("With u = x² + 1 this is (1/2)∫ u⁻² du from 1 to ∞, which is 1/2.","u = x² + 1 гэвэл 1-ээс ∞ хүртэлх (1/2)∫ u⁻² du болж 1/2 гарна.")],
 ["M32","A","BC","integrals", `${I()} ${fr(`${x} + 7`,`${x2} + 2${x} − 3`)} ${dx()} =`, [`2 ln|${x} − 1| − ln|${x} + 3| + ${C}`, `2 ln|${x} + 3| − ln|${x} − 1| + ${C}`, `2 ln|${x} − 1| + ln|${x} + 3| + ${C}`, `ln|${x2} + 2${x} − 3| + ${C}`], 0,
  N("Partial fractions: (x + 7)/((x − 1)(x + 3)) = 2/(x − 1) − 1/(x + 3).","Хялбар бутархайд задалбал (x + 7)/((x − 1)(x + 3)) = 2/(x − 1) − 1/(x + 3).")],
 ["M33","A","BC","applications", N(`A population satisfies ${fr(v("dP"),v("dt"))} = ${PP}(2 − ${fr(PP,"250")}) with ${PP}(0) = 60. What is ${PP} when it is growing fastest?`,`Популяц ${fr(v("dP"),v("dt"))} = ${PP}(2 − ${fr(PP,"250")}), ${PP}(0) = 60 нөхцөлийг хангана. Хамгийн хурдан өсөх үед ${PP} хэд вэ?`), ["125","250","500","1000"], 1,
  N("Growth is 0 when 2 − P/250 = 0, so the carrying capacity is 500. Logistic growth is fastest at half of that, 250.","2 − P/250 = 0 үед өсөлт 0 тул даацын хязгаар 500. Логистик өсөлт түүний тал буюу 250 дээр хамгийн хурдан.")],
 ["M34","A","BC","series", N(`If ${x} = ${sup(tt,2)} and ${y} = ${sup(tt,3)} − 3${tt}, then ${fr(`d<sup>2</sup>${y}`,`d${x2}`)} at ${tt} = 1 is`,`Хэрэв ${x} = ${sup(tt,2)}, ${y} = ${sup(tt,3)} − 3${tt} бол ${tt} = 1 үеийн ${fr(`d<sup>2</sup>${y}`,`d${x2}`)}`), ["0", fr("3","2"), "3", "6"], 1,
  N("dy/dx = (3t² − 3)/(2t). Its t-derivative at t = 1 is 3. Divide by dx/dt = 2 once more: 3/2.","dy/dx = (3t² − 3)/(2t). Үүний t-ээрх уламжлал t = 1 үед 3. Дахин dx/dt = 2-т хуваа: 3/2.")],
 ["M35","A","BC","series", N(`Which integral gives the area inside ${v("r")} = 4 sin θ and outside ${v("r")} = 2?`,`${v("r")} = 4 sin θ-ийн дотор, ${v("r")} = 2-ын гадна орших талбайг аль интеграл өгөх вэ?`), [`${fr("1","2")} ${I("0","π")} (16 sin<sup>2</sup>θ − 4) ${v("dθ")}`, `${fr("1","2")} ${I("π/6","5π/6")} (4 sin θ − 2)<sup>2</sup> ${v("dθ")}`, `${I("π/6","5π/6")} (16 sin<sup>2</sup>θ − 4) ${v("dθ")}`, `${fr("1","2")} ${I("π/6","5π/6")} (16 sin<sup>2</sup>θ − 4) ${v("dθ")}`], 3,
  N("The curves meet where sin θ = 1/2, at π/6 and 5π/6. Area is ½∫(outer² − inner²) dθ; square first, then subtract.","Муруйнууд sin θ = 1/2 буюу π/6, 5π/6 дээр огтлолцоно. Талбай ½∫(гадна² − дотор²) dθ; эхлээд квадрат зэрэгт дэвшүүлээд дараа нь хас.")],
 ["M36","A","BC","series", N(`A particle has velocity ⟨3${sup(tt,2)}, 4${tt}⟩ and is at (2, 5) when ${tt} = 1. Where is it when ${tt} = 2?`,`Бөөмийн хурд ⟨3${sup(tt,2)}, 4${tt}⟩, ${tt} = 1 үед (2, 5) цэгт байна. ${tt} = 2 үед хаана байх вэ?`), ["(7, 6)","(8, 8)","(9, 11)","(10, 13)"], 2,
  N("Displacement from 1 to 2 is ⟨8 − 1, 8 − 2⟩ = ⟨7, 6⟩. Add the starting point: (9, 11).","1-ээс 2 хүртэлх шилжилт ⟨8 − 1, 8 − 2⟩ = ⟨7, 6⟩. Эхлэх цэг дээр нэм: (9, 11).")],
 ["M37","A","BC","series", N(`The interval of convergence of ${S("n=1","∞")} ${fr(`(${x} − 3)<sup>n</sup>`,`${nn} · 2<sup>n</sup>`)} is`,`${S("n=1","∞")} ${fr(`(${x} − 3)<sup>n</sup>`,`${nn} · 2<sup>n</sup>`)} цувааны нийлэх муж`), [`1 < ${x} < 5`, `1 < ${x} ≤ 5`, `1 ≤ ${x} ≤ 5`, `1 ≤ ${x} < 5`], 3,
  N("The ratio test gives |x − 3| < 2. At x = 1 it’s the alternating harmonic series, which converges; at x = 5 it’s the harmonic series, which diverges.","Харьцааны шалгуур |x − 3| < 2 өгнө. x = 1 үед ээлжлэн тэмдэгт гармоник цуваа болж нийлнэ; x = 5 үед гармоник цуваа болж задарна.")],
 ["M38","A","BC","series", N("Which series converges conditionally?","Аль цуваа нөхцөлт нийлэх вэ?"), [`${S("n=1","∞")} ${fr("(−1)<sup>n</sup>",rt(nn))}`, `${S("n=1","∞")} ${fr("(−1)<sup>n</sup>",sup(nn,2))}`, `${S("n=1","∞")} ${fr(`(−1)<sup>n</sup>${nn}`,`${nn} + 1`)}`, `${S("n=1","∞")} (−${fr("2","3")})<sup>n</sup>`], 0,
  N("Σ(−1)ⁿ/√n converges by the alternating series test, but Σ1/√n is a p-series with p = 1/2 and diverges. The second and fourth converge absolutely; the third diverges.","Σ(−1)ⁿ/√n ээлжлэн тэмдэгт цувааны шалгуураар нийлнэ, харин Σ1/√n нь p = 1/2 тул задарна. Хоёр, дөрөв дэх нь абсолют нийлнэ; гурав дахь нь задарна.")],
 ["M39","A","BC","series", N(`${f}<sup>(n)</sup>(0) = ${fr(`(${nn} + 1)!`,"3<sup>n</sup>")} for all ${nn} ≥ 0. The coefficient of ${x3} in the Maclaurin series for ${f} is`,`Бүх ${nn} ≥ 0 үед ${f}<sup>(n)</sup>(0) = ${fr(`(${nn} + 1)!`,"3<sup>n</sup>")}. ${f}-ийн Маклорены цувааны ${x3}-ийн коэффициент`), [fr("1","27"), fr("4","81"), fr("4","27"), fr("8","9")], 2,
  N("The coefficient is f⁽³⁾(0)/3! = 4!/(27 · 3!) = 4/27.","Коэффициент нь f⁽³⁾(0)/3! = 4!/(27 · 3!) = 4/27.")],
 ["M40","A","BC","series", `${S("n=0","∞")} ${fr("(−1)<sup>n</sup>π<sup>2n</sup>","9<sup>n</sup>(2n)!")} =`, ["−1","0",fr("1","2"),fr(rt("3"),"2")], 2,
  N("This is the cosine series Σ(−1)ⁿx²ⁿ/(2n)! with x = π/3, and cos(π/3) = 1/2.","Энэ нь x = π/3 үеийн косинусын цуваа Σ(−1)ⁿx²ⁿ/(2n)! бөгөөд cos(π/3) = 1/2.")],
 ["M41","A","BC","series", `${S("n=1","∞")} ${fr("2<sup>n+1</sup>","5<sup>n</sup>")} =`, [fr("2","3"), fr("4","3"), fr("5","3"), fr("10","3")], 1,
  N("It’s geometric with first term 4/5 and ratio 2/5: (4/5)/(3/5) = 4/3.","Эхний гишүүн 4/5, харьцаа 2/5 байх геометр цуваа: (4/5)/(3/5) = 4/3.")],
 ["M42","A","BC","series", N(`For which positive values of ${v("p")} do both ${S("n=1","∞")} ${fr("1",sup(nn,`2${v("p")}`))} and ${S("n=1","∞")} (${fr(v("p"),"2")})<sup>n</sup> converge?`,`${S("n=1","∞")} ${fr("1",sup(nn,`2${v("p")}`))} ба ${S("n=1","∞")} (${fr(v("p"),"2")})<sup>n</sup> хоёулаа нийлэх эерэг ${v("p")} аль нь вэ?`), [`${fr("1","2")} < ${v("p")} < 1`, `1 < ${v("p")} < 2`, `0 < ${v("p")} < 2`, `${fr("1","2")} < ${v("p")} < 2`], 3,
  N("The p-series needs 2p > 1, so p > 1/2. The geometric series needs p/2 < 1, so p < 2.","p-цуваанд 2p > 1 буюу p > 1/2 хэрэгтэй. Геометр цуваанд p/2 < 1 буюу p < 2 хэрэгтэй.")],
 // ===== Part B, both exams =====
 ["M43","B","S","limits", N(`${f} is continuous on [0, 10]. Based on the table, what is the fewest number of times ${f}(${x}) = 17 for 0 < ${x} < 10?`,`${f} нь [0, 10] дээр тасралтгүй. Хүснэгтээс үзвэл 0 < ${x} < 10 үед ${f}(${x}) = 17 байх хамгийн цөөн тоо хэд вэ?`), ["1","2","3","4"], 2,
  N("By the Intermediate Value Theorem, 17 is reached on (0, 3), (3, 5) and (5, 8). From 8 to 10 the values go from 22 to 18, so 17 isn’t guaranteed there.","Завсрын утгын теоремоор (0, 3), (3, 5), (5, 8) дээр 17 гарна. 8-аас 10 хүртэл утга 22-оос 18 болох тул тэнд 17 заавал гарахгүй."),
  () => tbl([x, `${f}(${x})`], [["0","3","5","8","10"],["12","20","15","22","18"]])],
 ["M44","B","S","derivatives", N(`For what value of ${x} does the instantaneous rate of change of ${f}(${x}) = ${eu(`0.4${x}`)} equal its average rate of change on [0, 5]?`,`${f}(${x}) = ${eu(`0.4${x}`)}-ийн агшин зуурын өөрчлөлтийн хурд [0, 5] дээрх дундаж хурдтай тэнцэх ${x} аль нь вэ?`), ["1.278","2.500","2.904","3.195"], 2,
  N("The average rate is (e² − 1)/5 ≈ 1.278. Solve 0.4e^(0.4x) = 1.278: x ≈ 2.904.","Дундаж хурд (e² − 1)/5 ≈ 1.278. 0.4e^(0.4x) = 1.278-г бодвол x ≈ 2.904.")],
 ["M45","B","S","applications", N(`A particle moves along a line with velocity ${vv}(${tt}) = 3 sin(0.5${sup(tt,2)}) − 1. Its acceleration at ${tt} = 2 is approximately`,`Бөөм шулууны дагуу ${vv}(${tt}) = 3 sin(0.5${sup(tt,2)}) − 1 хурдтай хөдөлнө. ${tt} = 2 үеийн хурдатгал ойролцоогоор`), ["−2.497","−1.248","1.728","2.497"], 0,
  N("Acceleration is v′(2). Use deriv(v, 2), or 3t cos(0.5t²) = 6 cos 2 ≈ −2.497. The value 1.728 is the velocity.","Хурдатгал нь v′(2). deriv(v, 2) эсвэл 3t cos(0.5t²) = 6 cos 2 ≈ −2.497. 1.728 нь хурд.")],
 ["M46","B","S","applications", N(`The derivative of ${f} is ${fp}(${x}) = sin(${x2}) − 0.3${x}. How many relative maximums does ${f} have for 0 < ${x} < 3?`,`${f}-ийн уламжлал ${fp}(${x}) = sin(${x2}) − 0.3${x}. 0 < ${x} < 3 үед ${f} хэдэн локал максимумтай вэ?`), ["1","2","3","4"], 1,
  N("Graph f′. It crosses zero at about 0.300, 1.623, 2.687 and 2.894. It goes from + to − only at 1.623 and 2.894, so there are 2 relative maximums.","f′-ийн графикийг зур. Ойролцоогоор 0.300, 1.623, 2.687, 2.894 дээр тэг болно. Зөвхөн 1.623 ба 2.894 дээр +-ээс − болох тул 2 локал максимум.")],
 ["M47","B","S","applications", N(`If ${fpp}(${x}) = ${x2} − 3 sin ${x}, on which interval within 0 < ${x} < 3 is the graph of ${f} concave down?`,`Хэрэв ${fpp}(${x}) = ${x2} − 3 sin ${x} бол 0 < ${x} < 3 дотор ${f}-ийн график аль интервалд доошоо гүдгэр вэ?`), [`0 < ${x} < 0.915`, `0 < ${x} < 1.722`, `0.915 < ${x} < 3`, `1.722 < ${x} < 3`], 1,
  N("Graph f″ and find where it’s below the axis. Its zero is at x ≈ 1.722, and it’s negative before that.","f″-ийн графикийг зурж, тэнхлэгээс доош байх хэсгийг ол. Тэг нь x ≈ 1.722 дээр, түүнээс өмнө сөрөг.")],
 ["M48","B","S","integrals", N(`Use a trapezoidal sum with the four subintervals in the table to approximate ${I("0","10")} ${v("r")}(${tt}) ${dx("t")}.`,`Хүснэгтийн дөрвөн хэсгээр трапецын нийлбэр ашиглан ${I("0","10")} ${v("r")}(${tt}) ${dx("t")}-г ойролцоол.`), ["84","91","91.5","92"], 2,
  N("3(5 + 9)/2 + 1(9 + 12)/2 + 4(12 + 10)/2 + 2(10 + 6)/2 = 21 + 10.5 + 44 + 16 = 91.5. The widths aren’t equal, so handle each one separately.","3(5 + 9)/2 + 1(9 + 12)/2 + 4(12 + 10)/2 + 2(10 + 6)/2 = 21 + 10.5 + 44 + 16 = 91.5. Өргөнүүд тэнцүү биш тул тус бүрд нь бод."),
  () => tbl([tt, `${v("r")}(${tt})`], [["0","3","4","8","10"],["5","9","12","10","6"]])],
 ["M49","B","S","integrals", N(`If ${fp}(${x}) = ${fr(rt(`1 + ${x3}`),x)} and ${f}(2) = 5, then ${f}(4) ≈`,`Хэрэв ${fp}(${x}) = ${fr(rt(`1 + ${x3}`),x)}, ${f}(2) = 5 бол ${f}(4) ≈`), ["1.477","3.523","7.016","8.523"], 3,
  N("f(4) = f(2) + ∫₂⁴ f′(x) dx ≈ 5 + 3.523 = 8.523. Don’t forget to add the starting value.","f(4) = f(2) + ∫₂⁴ f′(x) dx ≈ 5 + 3.523 = 8.523. Эхний утгыг нэмэхээ бүү март.")],
 ["M50","B","S","applications", N(`The area of the region enclosed by ${y} = 6 − ${x2} and ${y} = ${eu(`${x}/2`)} is approximately`,`${y} = 6 − ${x2} ба ${y} = ${eu(`${x}/2`)}-ээр хүрээлэгдсэн мужийн талбай ойролцоогоор`), ["3.376","5.946","14.341","18.806"], 2,
  N("The curves meet at x ≈ −2.387 and x ≈ 1.861. Integrate (6 − x²) − e^(x/2) between them: about 14.341.","Муруйнууд x ≈ −2.387 ба x ≈ 1.861 дээр огтлолцоно. Хооронд нь (6 − x²) − e^(x/2)-г интегралчилбал ойролцоогоор 14.341.")],
 ["M51","B","S","applications", N(`A particle moves along a line with velocity ${vv}(${tt}) = 4 cos(${fr(sup(tt,2),"5")}). The total distance it travels for 0 ≤ ${tt} ≤ 4 is approximately`,`Бөөм шулууны дагуу ${vv}(${tt}) = 4 cos(${fr(sup(tt,2),"5")}) хурдтай хөдөлнө. 0 ≤ ${tt} ≤ 4 үед туулсан нийт зам ойролцоогоор`), ["5.782","7.993","11.703","15.973"], 2,
  N("Total distance is ∫₀⁴ |v(t)| dt ≈ 11.703. Without the absolute value you get the displacement, 5.782.","Нийт зам нь ∫₀⁴ |v(t)| dt ≈ 11.703. Абсолют утгагүй бол шилжилт 5.782 гарна.")],
 // ===== Part B, AB only =====
 ["M52","B","AB","derivatives", N(`The slope of the line tangent to ${y} = sin(ln(${x2} + 1)) at ${x} = 2 is approximately`,`${x} = 2 дээр ${y} = sin(ln(${x2} + 1))-ийг шүргэсэн шулууны налалт ойролцоогоор`), ["−0.039","−0.031","0.697","0.799"], 1,
  N("y′ = cos(ln(x² + 1)) · 2x/(x² + 1). At x = 2 that’s 0.8 cos(ln 5) ≈ −0.031.","y′ = cos(ln(x² + 1)) · 2x/(x² + 1). x = 2 үед 0.8 cos(ln 5) ≈ −0.031.")],
 ["M53","B","AB","integrals", N(`If ${kk} > 1 and ${I("1",kk)} (${fr("3",x)} + ${x}) ${dx()} = 10, then ${kk} ≈`,`Хэрэв ${kk} > 1 ба ${I("1",kk)} (${fr("3",x)} + ${x}) ${dx()} = 10 бол ${kk} ≈`), ["3.527","3.640","4.583","9.690"], 1,
  N("The integral is 3 ln k + (k² − 1)/2. Set it equal to 10 and solve with the calculator: k ≈ 3.640.","Интеграл нь 3 ln k + (k² − 1)/2. 10-тай тэнцүүлж тооны машинаар бодвол k ≈ 3.640.")],
 ["M54","B","AB","applications", N("A colony of bacteria grows at a rate proportional to its size. It has 300 cells at the start and 750 cells after 4 hours. About how many cells are there after 10 hours?","Бактерийн колони хэмжээтэйгээ пропорциональ хурдтай өснө. Эхэндээ 300 эс, 4 цагийн дараа 750 эс байв. 10 цагийн дараа ойролцоогоор хэдэн эстэй байх вэ?"), ["1425","1875","2965","4688"], 2,
  N("P = 300e^(kt) with k = ln(2.5)/4. At t = 10 this is 300 · 2.5^2.5 ≈ 2965. The value 1425 comes from assuming linear growth.","P = 300e^(kt), k = ln(2.5)/4. t = 10 үед 300 · 2.5^2.5 ≈ 2965. 1425 нь шугаман өсөлт гэж үзсэн алдаа.")],
 ["M55","B","AB","applications", N(`The temperature in a greenhouse is ${v("T")}(${tt}) = 12 + 9 sin(${fr(`π${tt}`,"10")}) degrees Celsius, ${tt} hours after sunrise. The average temperature over the first 8 hours is approximately`,`Нар мандсанаас хойш ${tt} цагийн дараа хүлэмжийн температур ${v("T")}(${tt}) = 12 + 9 sin(${fr(`π${tt}`,"10")}) °C. Эхний 8 цагийн дундаж температур ойролцоогоор`), ["14.645","18.478","20.560","147.825"], 1,
  N("Average value is (1/8)∫₀⁸ T(t) dt ≈ 147.825/8 ≈ 18.478.","Дундаж утга (1/8)∫₀⁸ T(t) dt ≈ 147.825/8 ≈ 18.478.")],
 // ===== Part B, BC only =====
 ["M56","B","BC","applications", N(`The length of the curve ${y} = ${x} sin ${x} from ${x} = 0 to ${x} = 3 is approximately`,`${x} = 0-ээс ${x} = 3 хүртэлх ${y} = ${x} sin ${x} муруйн урт ойролцоогоор`), ["3.030","3.111","4.594","7.686"], 2,
  N("Length is ∫₀³ √(1 + (sin x + x cos x)²) dx ≈ 4.594.","Урт нь ∫₀³ √(1 + (sin x + x cos x)²) dx ≈ 4.594.")],
 ["M57","B","BC","series", N(`A particle moves in the plane with ${x}′(${tt}) = cos(${sup(tt,2)}) and ${y}′(${tt}) = ${eu(`0.5${tt}`)} − 1. The total distance it travels for 0 ≤ ${tt} ≤ 2 is approximately`,`Бөөм хавтгайд ${x}′(${tt}) = cos(${sup(tt,2)}), ${y}′(${tt}) = ${eu(`0.5${tt}`)} − 1 байдлаар хөдөлнө. 0 ≤ ${tt} ≤ 2 үед туулсан нийт зам ойролцоогоор`), ["1.509","1.838","1.898","2.276"], 3,
  N("Integrate the speed: ∫₀² √(x′(t)² + y′(t)²) dt ≈ 2.276. The value 1.838 is the speed at t = 2.","Хурдны хэмжээг интегралчил: ∫₀² √(x′(t)² + y′(t)²) dt ≈ 2.276. 1.838 нь t = 2 үеийн хурдны хэмжээ.")],
 ["M58","B","BC","series", N(`The area of the region bounded by the polar curve ${v("r")} = θ + cos θ and the rays θ = 0 and θ = ${fr("π","2")} is approximately`,`${v("r")} = θ + cos θ туйлын муруй ба θ = 0, θ = ${fr("π","2")} цацрагуудаар хүрээлэгдсэн талбай ойролцоогоор`), ["1.117","1.609","2.234","3.219"], 1,
  N("½∫ r² dθ from 0 to π/2 ≈ 1.609. Forgetting the ½ gives 3.219.","0-ээс π/2 хүртэлх ½∫ r² dθ ≈ 1.609. ½-г мартвал 3.219 гарна.")],
 ["M59","B","BC","series", N(`${PP}<sub>3</sub>(${x}) is the third-degree Taylor polynomial for ${f} about ${x} = 0. If |${f}<sup>(4)</sup>(${x})| ≤ 5 for 0 ≤ ${x} ≤ 0.6, the Lagrange error bound for |${f}(0.6) − ${PP}<sub>3</sub>(0.6)| is`,`${PP}<sub>3</sub>(${x}) нь ${f}-ийн ${x} = 0 дээрх гуравдугаар зэргийн Тейлорын олон гишүүнт. 0 ≤ ${x} ≤ 0.6 үед |${f}<sup>(4)</sup>(${x})| ≤ 5 бол |${f}(0.6) − ${PP}<sub>3</sub>(0.6)|-ийн Лагранжийн алдааны хязгаар`), ["0.027","0.108","0.180","0.648"], 0,
  N("The bound is M · x⁴/4! = 5(0.6)⁴/24 = 0.027.","Хязгаар нь M · x⁴/4! = 5(0.6)⁴/24 = 0.027.")]
].map(([id, part, lvl, tp, q, o, a, e, fig]) => ({ id, part, lvl, tp, d: EASY.has(id) ? 1 : HARD.has(id) ? 3 : 2, o, a, e, fig, q0: q,
  get q(){ return L(this.q0) + (this.fig ? this.fig() : ""); } }));

/* ---------- free response (9 points each) ----------
   ex: which exam, n: question number, part: A = calculator, B = no calculator */
const PT = (en, mn) => [1, N(en, mn)];
const FR = [
 { id:"R1", ex:["AB","BC"], n:1, part:"A", t:N("Wool at a felt workshop","Эсгий цехийн ноос"),
   setup:N(`Wool is delivered to a felt workshop at a rate of ${v("D")}(${tt}) = 40 + 25 sin(${fr(sup(tt,2),"12")}) kilograms per hour. Workers process the wool at a rate of ${PP}(${tt}) = 12 ln(${sup(tt,2)} + 8) kilograms per hour. Both rates apply for 0 ≤ ${tt} ≤ 9, where ${tt} is measured in hours. At ${tt} = 0 there are 60 kilograms of unprocessed wool in the workshop.`,`Эсгий цехэд ноос цагт ${v("D")}(${tt}) = 40 + 25 sin(${fr(sup(tt,2),"12")}) килограмм хурдтай ирнэ. Ажилчид ноосыг цагт ${PP}(${tt}) = 12 ln(${sup(tt,2)} + 8) килограмм хурдтай боловсруулна. Хоёр хурд 0 ≤ ${tt} ≤ 9 үед үйлчлэх бөгөөд ${tt}-г цагаар хэмжинэ. ${tt} = 0 үед цехэд 60 килограмм боловсруулаагүй ноос байна.`),
   parts:[
    { q:N("How many kilograms of wool are delivered to the workshop from t = 0 to t = 9?","t = 0-ээс t = 9 хүртэл цехэд хэдэн килограмм ноос ирэх вэ?"),
      sol:[`${I("0","9")} ${v("D")}(${tt}) ${dx("t")} ≈ 399.079`, N("About 399.079 kilograms of wool are delivered.","Ойролцоогоор 399.079 килограмм ноос ирнэ.")],
      rub:[PT("Writes the integral of D from 0 to 9","D-ийн 0-ээс 9 хүртэлх интегралыг бичсэн"), PT("Answer 399.079 (or 399.078)","399.079 (эсвэл 399.078) хариу")] },
    { q:N(`Find ${v("D")}′(5). Using correct units, interpret your answer in the context of the problem.`,`${v("D")}′(5)-ийг ол. Зөв нэгж ашиглан хариугаа бодлогын нөхцөлд тайлбарла.`),
      sol:[`${v("D")}′(5) ≈ −10.216`, N("At t = 5 hours, the rate at which wool is delivered is decreasing at 10.216 kilograms per hour per hour.","t = 5 цагт ноос ирэх хурд цаг тутамд 10.216 кг/цаг-аар буурч байна.")],
      rub:[PT("Value −10.216","−10.216 утга"), PT("Says that the delivery rate is decreasing at t = 5, in kilograms per hour per hour","t = 5 үед ирэх хурд буурч байгааг цаг тутамд кг/цаг нэгжтэй хэлсэн")] },
    { q:N("Is the amount of unprocessed wool in the workshop increasing or decreasing at t = 6? Give a reason for your answer.","t = 6 үед цех дэх боловсруулаагүй ноосны хэмжээ өсөж байна уу, буурч байна уу? Үндэслэ."),
      sol:[`${v("D")}(6) ≈ 43.528, &nbsp; ${PP}(6) ≈ 45.410`, N("D(6) < P(6), so wool leaves faster than it arrives. The amount is decreasing.","D(6) < P(6) тул ноос ирэхээсээ хурдан боловсруулагдана. Хэмжээ буурч байна.")],
      rub:[PT("Compares D(6) with P(6)","D(6)-г P(6)-тай харьцуулсан"), PT("Decreasing, because D(6) < P(6)","D(6) < P(6) тул буурч байна")] },
    { q:N("At what time t, for 0 ≤ t ≤ 9, is the amount of unprocessed wool greatest? Justify your answer.","0 ≤ t ≤ 9 үед боловсруулаагүй ноосны хэмжээ аль t хугацаанд хамгийн их байх вэ? Үндэслэ."),
      sol:[N(`Amount: ${v("A")}(${tt}) = 60 + ${I("0",tt)} (${v("D")}(${v("s")}) − ${PP}(${v("s")})) ${dx("s")}`,`Хэмжээ: ${v("A")}(${tt}) = 60 + ${I("0",tt)} (${v("D")}(${v("s")}) − ${PP}(${v("s")})) ${dx("s")}`), N("D(t) = P(t) at t ≈ 5.932, the only critical point.","D(t) = P(t) нь t ≈ 5.932 дээр, цорын ганц критик цэг."), `${v("A")}(0) = 60, &nbsp; ${v("A")}(5.932) ≈ 172.122, &nbsp; ${v("A")}(9) ≈ 104.347`, N("The amount is greatest at t ≈ 5.932 hours.","Хэмжээ t ≈ 5.932 цагт хамгийн их.")],
      rub:[PT("Sets D(t) = P(t) (or D − P = 0)","D(t) = P(t) (эсвэл D − P = 0) гэж тавьсан"), PT("Answer t = 5.932","t = 5.932 хариу"), PT("Compares the amount at the critical point with both endpoints","Критик цэг дээрх хэмжээг хоёр төгсгөлтэй харьцуулсан")] } ] },
 { id:"R2", ex:["AB"], n:2, part:"A", t:N("Area and volume","Талбай ба эзлэхүүн"),
   setup:N(`Let ${v("R")} be the region in the first quadrant enclosed by the graphs of ${f}(${x}) = 4 ln(${x} + 1) and ${g}(${x}) = ${fr(x2,"2")}, as shown.`,`${v("R")} нь нэгдүгээр мөчид ${f}(${x}) = 4 ln(${x} + 1) ба ${g}(${x}) = ${fr(x2,"2")} графикуудаар хүрээлэгдсэн муж (зурагт үзүүлэв).`),
   fig:() => plotFig({ xr: [-0.5, 4.5], yr: [-0.8, 7.6], h: 330, fill: { a: 0, b: 3.4579683, top: q => 4 * Math.log(q + 1), bot: q => q * q / 2 }, curves: [{ f: q => 4 * Math.log(q + 1), a: 0, b: 4.4 }, { f: q => q * q / 2, a: 0, b: 3.75, cls: "fc fc2" }], labels: [[1.7, 2.6, "R", "middle"], [1.35, 4.3, "f", "end"], [2.75, 2.7, "g", "start"]], caption: cap("The region R","R муж"), alt: cap("The region R between two rising curves that start together at the origin. f is on top and g is below, until they cross between x = 3 and x = 4.", "Координатын эхээс хамт эхлэх хоёр өсөх муруйн хоорондох R муж. f дээр нь, g доор нь байх ба x = 3 ба x = 4-ийн хооронд огтлолцоно.") }),
   parts:[
    { q:N(`Find the area of ${v("R")}.`,`${v("R")} мужийн талбайг ол.`),
      sol:[N("f(x) = g(x) at x = 0 and x = B ≈ 3.457968. Store B in the calculator.","f(x) = g(x) нь x = 0 ба x = B ≈ 3.457968 дээр. B-г тооны машинд хадгал."), `${I("0",v("B"))} (${f}(${x}) − ${g}(${x})) ${dx()} ≈ 5.930`],
      rub:[PT("Integrand f(x) − g(x)","Интеграл доорх f(x) − g(x)"), PT("Limits 0 and 3.458","0 ба 3.458 хязгаар"), PT("Answer 5.930 (or 5.929)","5.930 (эсвэл 5.929) хариу")] },
    { q:N(`Find the volume of the solid generated when ${v("R")} is revolved about the line ${y} = −1.`,`${v("R")} мужийг ${y} = −1 шулууныг тойруулан эргүүлэхэд үүсэх биетийн эзлэхүүнийг ол.`),
      sol:[`π ${I("0",v("B"))} [(${f}(${x}) + 1)<sup>2</sup> − (${g}(${x}) + 1)<sup>2</sup>] ${dx()} ≈ 137.982`],
      rub:[PT("Washer form: outer radius squared minus inner radius squared","Цагирагийн хэлбэр: гадна радиусын квадратаас дотор радиусын квадратыг хассан"), PT("Correct radii f(x) + 1 and g(x) + 1","f(x) + 1 ба g(x) + 1 зөв радиусууд"), PT("Answer 137.982 (or 137.981), with π and the limits","137.982 (эсвэл 137.981) хариу, π ба хязгааруудтай")] },
    { q:N(`${v("R")} is the base of a solid. Each cross section perpendicular to the ${x}-axis is a rectangle whose height is 3${x}. Find the volume of the solid.`,`${v("R")} нь биетийн суурь. ${x} тэнхлэгт перпендикуляр огтлол бүр нь 3${x} өндөртэй тэгш өнцөгт. Биетийн эзлэхүүнийг ол.`),
      sol:[N("Each rectangle has base f(x) − g(x) and height 3x.","Тэгш өнцөгт бүрийн суурь f(x) − g(x), өндөр 3x."), `${I("0",v("B"))} 3${x}(${f}(${x}) − ${g}(${x})) ${dx()} ≈ 29.526`],
      rub:[PT("Cross-section area 3x(f(x) − g(x))","Огтлолын талбай 3x(f(x) − g(x))"), PT("Definite integral with limits 0 and 3.458","0 ба 3.458 хязгаартай тодорхой интеграл"), PT("Answer 29.526 (or 29.525)","29.526 (эсвэл 29.525) хариу")] } ] },
 { id:"R3", ex:["BC"], n:2, part:"A", t:N("Motion in the plane","Хавтгай дээрх хөдөлгөөн"),
   setup:N(`For 0 ≤ ${tt} ≤ 4, a particle moves in the ${x}${y}-plane with ${fr(v("dx"),v("dt"))} = 3 cos(${fr(sup(tt,2),"4")}) + 1 and ${fr(v("dy"),v("dt"))} = 2 ln(${tt} + 1) − ${fr(tt,"2")}. At ${tt} = 0 the particle is at the point (1, 3).`,`0 ≤ ${tt} ≤ 4 үед бөөм ${x}${y} хавтгайд ${fr(v("dx"),v("dt"))} = 3 cos(${fr(sup(tt,2),"4")}) + 1, ${fr(v("dy"),v("dt"))} = 2 ln(${tt} + 1) − ${fr(tt,"2")} байдлаар хөдөлнө. ${tt} = 0 үед бөөм (1, 3) цэгт байна.`),
   parts:[
    { q:N(`Find the slope of the line tangent to the path of the particle at ${tt} = 2.`,`${tt} = 2 үед бөөмийн замыг шүргэсэн шулууны налалтыг ол.`),
      sol:[`${dydx} = ${fr(`${y}′(2)`,`${x}′(2)`)} ≈ ${fr("1.197225","2.620907")} ≈ 0.457`],
      rub:[PT("Uses y′(2)/x′(2)","y′(2)/x′(2)-г ашигласан"), PT("Answer 0.457 (or 0.456)","0.457 (эсвэл 0.456) хариу")] },
    { q:N(`Find the speed and the acceleration vector of the particle at ${tt} = 2.`,`${tt} = 2 үеийн бөөмийн хурдны хэмжээ ба хурдатгалын векторыг ол.`),
      sol:[N(`speed = ${rt(`(${x}′(2))<sup>2</sup> + (${y}′(2))<sup>2</sup>`)} ≈ 2.881`,`хурдны хэмжээ = ${rt(`(${x}′(2))<sup>2</sup> + (${y}′(2))<sup>2</sup>`)} ≈ 2.881`), N(`acceleration = ⟨${x}″(2), ${y}″(2)⟩ ≈ ⟨−2.524, 0.167⟩`,`хурдатгал = ⟨${x}″(2), ${y}″(2)⟩ ≈ ⟨−2.524, 0.167⟩`)],
      rub:[PT("Speed 2.881","Хурдны хэмжээ 2.881"), PT("First component of the acceleration, −2.524","Хурдатгалын нэгдүгээр координат −2.524"), PT("Second component of the acceleration, 0.167 (or 0.166)","Хурдатгалын хоёрдугаар координат 0.167 (эсвэл 0.166)")] },
    { q:N(`Find the position of the particle at ${tt} = 4.`,`${tt} = 4 үеийн бөөмийн байрлалыг ол.`),
      sol:[`${x}(4) = 1 + ${I("0","4")} ${x}′(${tt}) ${dx("t")} ≈ 7.769`, `${y}(4) = 3 + ${I("0","4")} ${y}′(${tt}) ${dx("t")} ≈ 7.094`, N("The particle is at about (7.769, 7.094).","Бөөм ойролцоогоор (7.769, 7.094) цэгт байна.")],
      rub:[PT("x(4) = 7.769 (or 7.768), using the initial value 1","Эхний утга 1-ийг ашигласан x(4) = 7.769 (эсвэл 7.768)"), PT("y(4) = 7.094, using the initial value 3","Эхний утга 3-ыг ашигласан y(4) = 7.094")] },
    { q:N(`Find the total distance traveled by the particle for 0 ≤ ${tt} ≤ 4.`,`0 ≤ ${tt} ≤ 4 үед бөөмийн туулсан нийт замыг ол.`),
      sol:[`${I("0","4")} ${rt(`(${x}′(${tt}))<sup>2</sup> + (${y}′(${tt}))<sup>2</sup>`)} ${dx("t")} ≈ 11.522`],
      rub:[PT("Integral of the speed from 0 to 4","Хурдны хэмжээний 0-ээс 4 хүртэлх интеграл"), PT("Answer 11.522 (or 11.521)","11.522 (эсвэл 11.521) хариу")] } ] },
 { id:"R4", ex:["AB","BC"], n:3, part:"B", t:N("Ice on the Tuul River","Туул голын мөс"),
   setup:N(`The thickness of the ice on a river, in centimeters, is given by a differentiable function ${HH}(${tt}), where ${tt} is the number of days since December 1. Selected values are shown in the table.`,`Голын мөсний зузааныг (сантиметрээр) дифференциалчлагдах ${HH}(${tt}) функцээр өгөв. ${tt} нь 12-р сарын 1-нээс хойших өдрийн тоо. Зарим утгыг хүснэгтэд үзүүлэв.`),
   fig:() => tbl([L(N(`${tt} (days)`,`${tt} (өдөр)`)), L(N(`${HH}(${tt}) (cm)`,`${HH}(${tt}) (см)`))], [["0","4","10","16","20"],["8","20","35","44","48"]]),
   parts:[
    { q:N(`Use the data to approximate ${HH}′(7). Using correct units, interpret your answer in context.`,`Өгөгдлөөр ${HH}′(7)-г ойролцоол. Зөв нэгж ашиглан хариугаа нөхцөлд нь тайлбарла.`),
      sol:[`${HH}′(7) ≈ ${fr(`${HH}(10) − ${HH}(4)`,"10 − 4")} = ${fr("35 − 20","6")} = 2.5`, N("On day 7 the ice is getting thicker at about 2.5 centimeters per day.","7 дахь өдөр мөс өдөрт ойролцоогоор 2.5 см-ээр зузаарч байна.")],
      rub:[PT("Approximation 2.5, with the difference quotient shown","Ялгаварт харьцааг харуулсан 2.5 ойролцоо утга"), PT("Interpretation with units (cm per day) at t = 7","t = 7 үеийн нэгжтэй (см/өдөр) тайлбар")] },
    { q:N(`Must there be a time ${tt}, for 0 < ${tt} < 20, when ${HH}′(${tt}) = 2? Justify your answer.`,`0 < ${tt} < 20 үед ${HH}′(${tt}) = 2 байх ${tt} хугацаа заавал байх уу? Үндэслэ.`),
      sol:[`${fr(`${HH}(20) − ${HH}(0)`,"20 − 0")} = ${fr("48 − 8","20")} = 2`, N("H is differentiable, so it is also continuous on [0, 20]. By the Mean Value Theorem, yes.","H дифференциалчлагдах тул [0, 20] дээр мөн тасралтгүй. Дундаж утгын теоремоор тийм.")],
      rub:[PT("Finds the average rate of change, 2, on [0, 20]","[0, 20] дээрх өөрчлөлтийн дундаж хурд 2-ыг олсон"), PT("Answers yes, using that H is differentiable (so continuous) and the Mean Value Theorem","H дифференциалчлагдах (тиймээс тасралтгүй) гэдэг ба дундаж утгын теоремыг ашиглан тийм гэж хариулсан")] },
    { q:N(`Use a trapezoidal sum with the four subintervals in the table to approximate ${fr("1","20")} ${I("0","20")} ${HH}(${tt}) ${dx("t")}. Explain the meaning of this expression in context.`,`Хүснэгтийн дөрвөн хэсгээр трапецын нийлбэр ашиглан ${fr("1","20")} ${I("0","20")} ${HH}(${tt}) ${dx("t")}-г ойролцоол. Энэ илэрхийллийн утгыг нөхцөлд нь тайлбарла.`),
      sol:[`${fr("1","20")} (4 · ${fr("8 + 20","2")} + 6 · ${fr("20 + 35","2")} + 6 · ${fr("35 + 44","2")} + 4 · ${fr("44 + 48","2")})`, `= ${fr("1","20")} (56 + 165 + 237 + 184) = ${fr("642","20")} = 32.1`, N("This is the average thickness of the ice, in centimeters, over the 20 days.","Энэ нь 20 өдрийн туршид мөсний дундаж зузаан (сантиметрээр).")],
      rub:[PT("Trapezoidal sum with the correct uneven widths","Тэгш бус зөв өргөнтэй трапецын нийлбэр"), PT("Answer 32.1 (or 642/20)","32.1 (эсвэл 642/20) хариу"), PT("Says it’s the average thickness from t = 0 to t = 20, in cm","t = 0-ээс t = 20 хүртэлх дундаж зузаан (см) гэж хэлсэн")] },
    { q:N(`In one model, a sheet of ice ${HH} centimeters thick can hold a load of ${LL} = 4${sup(HH,2)} kilograms. If ${HH}′(10) = 2, find the rate at which ${LL} is changing at ${tt} = 10.`,`Нэг загвараар ${HH} сантиметр зузаан мөс ${LL} = 4${sup(HH,2)} килограмм ачаа даана. Хэрэв ${HH}′(10) = 2 бол ${tt} = 10 үед ${LL}-ийн өөрчлөгдөх хурдыг ол.`),
      sol:[`${fr(v("dL"),v("dt"))} = 8${HH} · ${fr(v("dH"),v("dt"))}`, `= 8(35)(2) = 560`, N("The load is increasing at 560 kilograms per day.","Даах ачаа өдөрт 560 килограммаар нэмэгдэж байна.")],
      rub:[PT("Chain rule: dL/dt = 8H · dH/dt","Гинжин дүрэм: dL/dt = 8H · dH/dt"), PT("Answer 560","560 хариу")] } ] },
 { id:"R5", ex:["AB","BC"], n:4, part:"B", t:N(`Reading the graph of ${fp}`,`${fp}-ийн графикийг унших`),
   setup:N(`The function ${f} is differentiable on [−2, 6] and ${f}(0) = 3. The graph of ${fp}, the derivative of ${f}, consists of three line segments and is shown.`,`${f} функц [−2, 6] дээр дифференциалчлагдах бөгөөд ${f}(0) = 3. ${f}-ийн уламжлал ${fp}-ийн график гурван хэрчмээс тогтоно (зурагт үзүүлэв).`),
   fig:() => zig(PTS_FR, [-2.6, 6.6], [-3, 3], cap("Graph of f′","f′-ийн график")),
   parts:[
    { q:N(`Find ${f}(−2) and ${f}(6).`,`${f}(−2) ба ${f}(6)-г ол.`),
      sol:[`${f}(−2) = 3 − ${I("−2","0")} ${fp}(${x}) ${dx()} = 3 − (−1 + 1) = 3`, `${f}(6) = 3 + ${I("0","6")} ${fp}(${x}) ${dx()} = 3 + (2 − 2 − 2) = 1`],
      rub:[PT("f(−2) = 3","f(−2) = 3"), PT("f(6) = 1","f(6) = 1")] },
    { q:N(`Find the ${x}-coordinate of each point of inflection of the graph of ${f} for −2 < ${x} < 6. Give a reason for your answer.`,`−2 < ${x} < 6 үед ${f}-ийн графикийн гулзайлтын цэг бүрийн ${x} координатыг ол. Үндэслэ.`),
      sol:[N("x = 0 and x = 4","x = 0 ба x = 4"), N("f′ changes from increasing to decreasing at x = 0, and from decreasing to increasing at x = 4.","f′ нь x = 0 дээр өсөхөөс буурахад, x = 4 дээр буурахаас өсөхөд шилжинэ.")],
      rub:[PT("Both x = 0 and x = 4, and no others","x = 0 ба x = 4 хоёуланг нь, өөр цэггүй"), PT("Reason: f′ changes between increasing and decreasing there","Үндэслэл: f′ тэнд өсөх, буурах хооронд шилжинэ")] },
    { q:N(`Find the absolute minimum value of ${f} on [−2, 6]. Justify your answer.`,`[−2, 6] дээрх ${f}-ийн абсолют минимум утгыг ол. Үндэслэ.`),
      sol:[N("f′(x) = 0 at x = −1, x = 2 and x = 6.","f′(x) = 0 нь x = −1, x = 2, x = 6 дээр."), `${f}(−2) = 3, &nbsp; ${f}(−1) = 2, &nbsp; ${f}(2) = 5, &nbsp; ${f}(6) = 1`, N("The absolute minimum value is 1, at x = 6.","Абсолют минимум утга x = 6 дээр 1.")],
      rub:[PT("Considers f′(x) = 0 and finds x = −1 and x = 2","f′(x) = 0-ийг авч үзэн x = −1, x = 2-ыг олсон"), PT("Answer 1","1 хариу"), PT("Justification: compares f at the critical points and both endpoints","Үндэслэл: критик цэгүүд ба хоёр төгсгөл дээрх f-ийг харьцуулсан")] },
    { q:N(`Find ${lim("x→0")} ${fr(`${f}(${x}) − 3`,`${eu(`2${x}`)} − 1`)}. Show the work that leads to your answer.`,`${lim("x→0")} ${fr(`${f}(${x}) − 3`,`${eu(`2${x}`)} − 1`)}-ийг ол. Ажиллагаагаа харуул.`),
      sol:[N("The top and the bottom both approach 0 (f is continuous and f(0) = 3), so L’Hôpital’s Rule applies.","Хүртвэр, хуваарь хоёул 0 руу тэмүүлнэ (f тасралтгүй, f(0) = 3) тул Лопиталийн дүрэм хэрэглэнэ."), `${lim("x→0")} ${fr(`${fp}(${x})`,`2${eu(`2${x}`)}`)} = ${fr("2","2")} = 1`],
      rub:[PT("Shows that both limits are 0 and applies L’Hôpital’s Rule","Хоёр хязгаар 0 гэдгийг харуулж Лопиталийн дүрэм хэрэглэсэн"), PT("Answer 1","1 хариу")] } ] },
 { id:"R6", ex:["AB"], n:5, part:"B", t:N("A differential equation","Дифференциал тэгшитгэл"),
   setup:N(`Let ${y} = ${f}(${x}) be the particular solution to the differential equation ${dydx} = ${fr(`${x}(3 − ${y})`,"2")} with ${f}(2) = 1.`,`${y} = ${f}(${x}) нь ${dydx} = ${fr(`${x}(3 − ${y})`,"2")} дифференциал тэгшитгэлийн ${f}(2) = 1 байх тухайн шийд гэе.`),
   parts:[
    { q:N(`Write an equation for the line tangent to the graph of ${f} at ${x} = 2, and use it to approximate ${f}(1.9).`,`${x} = 2 дээр ${f}-ийн графикийг шүргэсэн шулууны тэгшитгэлийг бичиж, ${f}(1.9)-ийг ойролцоол.`),
      sol:[N(`At (2, 1) the slope is ${fr("2(3 − 1)","2")} = 2.`,`(2, 1) дээр налалт ${fr("2(3 − 1)","2")} = 2.`), `${y} = 1 + 2(${x} − 2)`, `${f}(1.9) ≈ 1 + 2(−0.1) = 0.8`],
      rub:[PT("Tangent line y = 1 + 2(x − 2)","Шүргэгч y = 1 + 2(x − 2)"), PT("Approximation 0.8","0.8 ойролцоо утга")] },
    { q:N(`Find ${fr(`d<sup>2</sup>${y}`,`d${x2}`)} in terms of ${x} and ${y}. Is the graph of ${f} concave up or concave down at the point (2, 1)?`,`${fr(`d<sup>2</sup>${y}`,`d${x2}`)}-ийг ${x} ба ${y}-ээр илэрхийл. (2, 1) цэг дээр ${f}-ийн график дээшээ гүдгэр үү, доошоо гүдгэр үү?`),
      sol:[`${fr(`d<sup>2</sup>${y}`,`d${x2}`)} = ${fr(`3 − ${y}`,"2")} − ${fr(x,"2")} ${dydx} = ${fr(`3 − ${y}`,"2")} − ${fr(`${x2}(3 − ${y})`,"4")}`, N("At (2, 1): 1 − 2 = −1 < 0, so the graph is concave down.","(2, 1) дээр 1 − 2 = −1 < 0 тул график доошоо гүдгэр.")],
      rub:[PT("Product rule on x(3 − y)/2, with dy/dx","x(3 − y)/2 дээр dy/dx-тэй үржвэрийн дүрэм"), PT("Substitutes dy/dx to write it in terms of x and y","dy/dx-ийг орлуулж x, y-ээр илэрхийлсэн"), PT("Concave down, because the second derivative at (2, 1) is −1","(2, 1) дээр хоёрдугаар уламжлал −1 тул доошоо гүдгэр")] },
    { q:N(`Use separation of variables to find ${y} = ${f}(${x}).`,`Хувьсагчийг салгах аргаар ${y} = ${f}(${x})-ийг ол.`),
      sol:[`${I()} ${fr("1",`3 − ${y}`)} ${dx("y")} = ${I()} ${fr(x,"2")} ${dx()}`, `−ln|3 − ${y}| = ${fr(x2,"4")} + ${C}`, N(`${f}(2) = 1 gives −ln 2 = 1 + ${C}, so ${C} = −1 − ln 2.`,`${f}(2) = 1-ээс −ln 2 = 1 + ${C} тул ${C} = −1 − ln 2.`), `3 − ${y} = 2${eu(`1 − ${x}²/4`)}`, `${y} = 3 − 2${eu(`1 − ${x}²/4`)}`],
      rub:[PT("Separates the variables","Хувьсагчийг салгасан"), PT("Both antiderivatives correct","Хоёр эх функц зөв"), PT("Includes + C and uses f(2) = 1","+ C бичиж f(2) = 1-ийг ашигласан"), PT("Solves for y","y-г олсон")] } ] },
 { id:"R7", ex:["AB"], n:6, part:"B", t:N("A curve and a moving particle","Муруй ба хөдөлгөөнт бөөм"),
   setup:N(`Consider the curve defined by ${x2} + ${x}${y} + ${sup(y,2)} = 12.`,`${x2} + ${x}${y} + ${sup(y,2)} = 12 тэгшитгэлээр өгөгдсөн муруйг авч үзье.`),
   parts:[
    { q:N(`Show that ${dydx} = −${fr(`2${x} + ${y}`,`${x} + 2${y}`)}.`,`${dydx} = −${fr(`2${x} + ${y}`,`${x} + 2${y}`)} болохыг харуул.`),
      sol:[`2${x} + ${y} + ${x}${dydx} + 2${y}${dydx} = 0`, `(${x} + 2${y})${dydx} = −(2${x} + ${y})`, `${dydx} = −${fr(`2${x} + ${y}`,`${x} + 2${y}`)}`],
      rub:[PT("Implicit differentiation, with the product rule on xy","xy дээр үржвэрийн дүрэмтэй далд дифференциалчлал"), PT("Work that leads to the given result","Өгөгдсөн үр дүнд хүргэсэн ажиллагаа")] },
    { q:N("Write an equation for the line tangent to the curve at the point (2, 2).","(2, 2) цэг дээр муруйг шүргэсэн шулууны тэгшитгэлийг бич."),
      sol:[N(`slope = −${fr("4 + 2","2 + 4")} = −1`,`налалт = −${fr("4 + 2","2 + 4")} = −1`), `${y} − 2 = −(${x} − 2)`],
      rub:[PT("Slope −1","−1 налалт"), PT("Tangent line equation through (2, 2)","(2, 2)-ыг дайрсан шүргэгчийн тэгшитгэл")] },
    { q:N("Find the coordinates of each point on the curve where the tangent line is horizontal.","Шүргэгч шулуун нь хэвтээ байх муруйн цэг бүрийн координатыг ол."),
      sol:[N(`Horizontal when 2${x} + ${y} = 0, so ${y} = −2${x}.`,`2${x} + ${y} = 0 буюу ${y} = −2${x} үед хэвтээ.`), `${x2} − 2${x2} + 4${x2} = 12 &nbsp;⇒&nbsp; 3${x2} = 12 &nbsp;⇒&nbsp; ${x} = ±2`, N("The points are (2, −4) and (−2, 4). At both, x + 2y ≠ 0.","Цэгүүд нь (2, −4) ба (−2, 4). Хоёуланд нь x + 2y ≠ 0.")],
      rub:[PT("Sets 2x + y = 0","2x + y = 0 гэж тавьсан"), PT("Substitutes y = −2x into the equation of the curve","y = −2x-ийг муруйн тэгшитгэлд орлуулсан"), PT("Both points (2, −4) and (−2, 4)","(2, −4) ба (−2, 4) хоёр цэг")] },
    { q:N(`A particle moves along the curve. When it is at (2, 2), ${fr(v("dx"),v("dt"))} = 3. Find ${fr(v("dy"),v("dt"))} at that moment.`,`Бөөм муруйн дагуу хөдөлнө. (2, 2) цэгт байх үед ${fr(v("dx"),v("dt"))} = 3. Тэр агшин дахь ${fr(v("dy"),v("dt"))}-г ол.`),
      sol:[`${fr(v("dy"),v("dt"))} = ${dydx} · ${fr(v("dx"),v("dt"))}`, `= (−1)(3) = −3`],
      rub:[PT("Uses the chain rule (or differentiates the curve with respect to t)","Гинжин дүрэм ашигласан (эсвэл муруйг t-ээр дифференциалчилсан)"), PT("Answer −3","−3 хариу")] } ] },
 { id:"R8", ex:["BC"], n:5, part:"B", t:N("Integrals of a rational function","Рационал функцийн интегралууд"),
   setup:N(`Let ${f}(${x}) = ${fr("6",`(${x} + 1)(${x} + 3)`)} for ${x} ≥ 0.`,`${x} ≥ 0 үед ${f}(${x}) = ${fr("6",`(${x} + 1)(${x} + 3)`)} гэе.`),
   parts:[
    { q:N(`Find ${I("0","1")} ${f}(${x}) ${dx()}.`,`${I("0","1")} ${f}(${x}) ${dx()}-ийг ол.`),
      sol:[`${fr("6",`(${x} + 1)(${x} + 3)`)} = ${fr("3",`${x} + 1`)} − ${fr("3",`${x} + 3`)}`, `[3 ln|${x} + 1| − 3 ln|${x} + 3|]<sub>0</sub><sup>1</sup>`, `= 3 ln ${fr("1","2")} − 3 ln ${fr("1","3")} = 3 ln ${fr("3","2")}`],
      rub:[PT("Partial fractions 3/(x + 1) − 3/(x + 3)","Хялбар бутархай 3/(x + 1) − 3/(x + 3)"), PT("Correct antiderivatives","Зөв эх функцүүд"), PT("Answer 3 ln(3/2), or an equal value","3 ln(3/2) эсвэл түүнтэй тэнцүү хариу")] },
    { q:N(`Find the area of the unbounded region between the graph of ${f} and the ${x}-axis for ${x} ≥ 0.`,`${x} ≥ 0 үед ${f}-ийн график ба ${x} тэнхлэгийн хоорондох хязгааргүй мужийн талбайг ол.`),
      sol:[`${lim("b→∞")} ${I("0",b)} ${f}(${x}) ${dx()} = ${lim("b→∞")} (3 ln ${fr(`${b} + 1`,`${b} + 3`)} − 3 ln ${fr("1","3")})`, `= 0 + 3 ln 3 = 3 ln 3`],
      rub:[PT("Writes the improper integral with a limit","Өргөтгөсөн интегралыг хязгаараар бичсэн"), PT("Answer 3 ln 3","3 ln 3 хариу")] },
    { q:N(`Find ${I("0","1")} ${x} ${fp}(${x}) ${dx()}.`,`${I("0","1")} ${x} ${fp}(${x}) ${dx()}-ийг ол.`),
      sol:[N(`By parts: ${v("u")} = ${x}, ${v("dv")} = ${fp}(${x}) ${dx()}`,`Хэсэгчлэн: ${v("u")} = ${x}, ${v("dv")} = ${fp}(${x}) ${dx()}`), `[${x}${f}(${x})]<sub>0</sub><sup>1</sup> − ${I("0","1")} ${f}(${x}) ${dx()} = ${f}(1) − 3 ln ${fr("3","2")}`, `= ${fr("3","4")} − 3 ln ${fr("3","2")}`],
      rub:[PT("Integration by parts: x f(x) − ∫ f(x) dx","Хэсэгчлэн интегралчлах: x f(x) − ∫ f(x) dx"), PT("Answer 3/4 minus the answer to part (a)","3/4-өөс (a)-гийн хариуг хассан хариу")] },
    { q:N(`Determine whether ${S("n=0","∞")} ${f}(${nn}) converges. Give a reason for your answer.`,`${S("n=0","∞")} ${f}(${nn}) нийлэх эсэхийг тогтоо. Үндэслэ.`),
      sol:[N("f is positive, continuous and decreasing for x ≥ 0.","x ≥ 0 үед f эерэг, тасралтгүй, буурах функц."), N("The improper integral in part (b) converges, so the series converges by the integral test.","(b)-гийн өргөтгөсөн интеграл нийлэх тул интегралын шалгуураар цуваа нийлнэ.")],
      rub:[PT("Chooses a valid test and checks its conditions (integral test, or comparison with Σ 1/n²)","Тохирох шалгуур сонгож нөхцөлийг нь шалгасан (интегралын шалгуур эсвэл Σ 1/n²-тэй харьцуулах)"), PT("Converges, with the reason","Нийлнэ, үндэслэлтэй")] } ] },
 { id:"R9", ex:["BC"], n:6, part:"B", t:N("A power series","Зэрэгт цуваа"),
   setup:N(`The function ${f} is defined by the power series ${f}(${x}) = ${S("n=1","∞")} ${fr(`(−1)<sup>n+1</sup>(${x} − 2)<sup>n</sup>`,`${nn} · 3<sup>n</sup>`)} for all ${x} where the series converges.`,`${f} функцийг цуваа нийлэх бүх ${x} дээр ${f}(${x}) = ${S("n=1","∞")} ${fr(`(−1)<sup>n+1</sup>(${x} − 2)<sup>n</sup>`,`${nn} · 3<sup>n</sup>`)} зэрэгт цуваагаар тодорхойлов.`),
   parts:[
    { q:N("Find the interval of convergence of the series. Show the work that leads to your answer.","Цувааны нийлэх мужийг ол. Ажиллагаагаа харуул."),
      sol:[`${lim("n→∞")} |${fr(`(${x} − 2)<sup>n+1</sup>`,`(${nn} + 1)3<sup>n+1</sup>`)} · ${fr(`${nn} · 3<sup>n</sup>`,`(${x} − 2)<sup>n</sup>`)}| = ${fr(`|${x} − 2|`,"3")} < 1`, `−1 < ${x} < 5`, N(`At ${x} = 5: ${S("n=1","∞")} ${fr("(−1)<sup>n+1</sup>",nn)} converges by the alternating series test.`,`${x} = 5 үед ${S("n=1","∞")} ${fr("(−1)<sup>n+1</sup>",nn)} ээлжлэн тэмдэгт цувааны шалгуураар нийлнэ.`), N(`At ${x} = −1: ${S("n=1","∞")} −${fr("1",nn)} diverges (harmonic series).`,`${x} = −1 үед ${S("n=1","∞")} −${fr("1",nn)} задарна (гармоник цуваа).`), N(`The interval is −1 < ${x} ≤ 5.`,`Нийлэх муж: −1 < ${x} ≤ 5.`)],
      rub:[PT("Sets up the ratio","Харьцааг бичсэн"), PT("Limit |x − 2|/3 and the interior −1 < x < 5","|x − 2|/3 хязгаар ба −1 < x < 5 дотоод муж"), PT("Checks both endpoints","Хоёр төгсгөлийг шалгасан"), PT("Answer −1 < x ≤ 5, with correct reasons at the endpoints","Төгсгөлүүдийн зөв үндэслэлтэй −1 < x ≤ 5 хариу")] },
    { q:N(`Write the first three nonzero terms and the general term of the power series for ${fp}(${x}) about ${x} = 2. Then write ${fp}(${x}) as a rational function for |${x} − 2| < 3.`,`${x} = 2 орчмын ${fp}(${x})-ийн зэрэгт цувааны эхний гурван тэг биш гишүүн ба ерөнхий гишүүнийг бич. Дараа нь |${x} − 2| < 3 үед ${fp}(${x})-ийг рационал функцээр илэрхийл.`),
      sol:[`${fp}(${x}) = ${fr("1","3")} − ${fr(`${x} − 2`,"9")} + ${fr(`(${x} − 2)<sup>2</sup>`,"27")} − ⋯ + ${fr(`(−1)<sup>n+1</sup>(${x} − 2)<sup>n−1</sup>`,"3<sup>n</sup>")} + ⋯`, N(`Geometric, with first term ${fr("1","3")} and ratio −${fr(`${x} − 2`,"3")}.`,`Эхний гишүүн ${fr("1","3")}, харьцаа −${fr(`${x} − 2`,"3")} байх геометр цуваа.`), `${fp}(${x}) = ${fr("1/3",`1 + (${x} − 2)/3`)} = ${fr("1",`${x} + 1`)}`],
      rub:[PT("First three terms","Эхний гурван гишүүн"), PT("General term","Ерөнхий гишүүн"), PT("f′(x) = 1/(x + 1), from the geometric series","Геометр цуваанаас f′(x) = 1/(x + 1)")] },
    { q:N(`The first two nonzero terms of the series for ${f} are used to approximate ${f}(3). Show that the approximation differs from ${f}(3) by less than ${fr("1","80")}.`,`${f}-ийн цувааны эхний хоёр тэг биш гишүүнээр ${f}(3)-ыг ойролцоолов. Энэ утга ${f}(3)-аас ${fr("1","80")}-аас бага зөрнө гэдгийг харуул.`),
      sol:[N("At x = 3 the series alternates, and its terms decrease in size to 0.","x = 3 үед цуваа ээлжлэн тэмдэгт бөгөөд гишүүдийн хэмжээ 0 хүртэл буурна."), N(`The error is less than the third term: ${fr("1","3 · 3<sup>3</sup>")} = ${fr("1","81")} < ${fr("1","80")}.`,`Алдаа гурав дахь гишүүнээс бага: ${fr("1","3 · 3<sup>3</sup>")} = ${fr("1","81")} < ${fr("1","80")}.`)],
      rub:[PT("Uses the third term, 1/81, as the error bound","Гурав дахь гишүүн 1/81-ийг алдааны хязгаар болгосон"), PT("Justifies it with the alternating series error bound","Ээлжлэн тэмдэгт цувааны алдааны хязгаараар үндэслэсэн")] } ] }
];
FR.forEach(p => { p.q = ""; p.tp = "applications"; });

/* ---------- wording ---------- */
Object.assign(STR.en, {
  fmTitle:"Full mock exam", fmSec1:"Section I: Multiple choice", fmSec2:"Section II: Free response", fmPartA:"Part A", fmPartB:"Part B",
  fmQs:"{n} questions", fmMin:"{n} min", fmCalcY:"Calculator", fmCalcN:"No calculator",
  fmWhich:"Which exam are you taking?", fmLen:"3 hours 10 minutes, plus a break. You can stop between parts and finish on another day, on this device.",
  fmNeed:"Have paper and a pencil ready. You write the free-response answers on paper, then score them yourself with the scoring guide.",
  fmStart:"Start the full mock exam", fmResume:"Continue your exam", fmResumeD:"You have an unfinished Calculus {ex} exam. Next: {s}.", fmDrop:"Delete it and start over", fmDropQ:"Delete your unfinished exam? Your answers will be lost.",
  fmLast:"Your last result", fmLastL:"Calculus {ex}, {d}: estimated score {s}", fmSame:"This exam has one set of questions for AB and one for BC, so your first try gives the most honest score. Some questions are on both.",
  fmBegin:"Start {p}", fmLater:"Finish later", fmDone:"{p} is finished.", fmTimeUp:"Time is up. {p} is finished.", fmNoBack:"As on the real exam, you can’t go back to a part once it’s finished.",
  fmBreak:"Time for a break. The real exam gives you 10 minutes between the two sections. Start when you’re ready.",
  fmNext:"Next: {s}", fmCalcOn:"You need a graphing calculator for this part. Use your own or the one on this site. Set yours to radian mode.", fmCalcOff:"Put your calculator away. It isn’t allowed in this part.",
  fmPaper:"Write your answers on paper and show your work. Give decimal answers to three places.", fmClock:"The clock starts when you press the button.",
  fmEnd:"Finish {p}?", fmEndQ:"Finish {p}? You can’t come back to it.", fmEndUn:"Unanswered questions in {p}: {n}. Finish anyway? You can’t come back to it.", fmEndFr:"Questions in {p} not marked as done: {n}. Finish anyway? You can’t come back to it.",
  fmExit:"Leave the exam? Your answers and the time you have left are saved on this device.",
  fmOnPaper:"I’ve finished this question on paper", fmScoreT:"Score your free response", fmScoreD:"Compare your paper with each solution and check only the points you clearly earned. If you’re not sure, leave the box empty. Graders give credit only for work they can see.",
  fmScoreOf:"Question {i} of {n}", fmYour:"Your points", fmNextQ:"Next question", fmPrevQ:"Previous question", fmSee:"See my estimated score", fmEmptyQ:"You gave yourself 0 points on question {q}. Is that right?",
  fmEst:"Estimated AP score", fmRange:"Likely range: {a} to {b}", fmRange1:"Most likely a {a}", fmPoints:"{c} of 108 points", fmMc:"Multiple choice", fmFr:"Free response", fmOf:"{a} of {b}", fmHalf:"{p} of 54 points",
  fmWhyT:"How this estimate works", fmWhy1:"Each section counts for half of your score, 54 points each.",
  fmWhy2:"The College Board sets the score cutoffs again each year, so nobody can know your real score in advance. This estimate uses the cutoffs from its 2012 Calculus AB practice exam: 67 points or more for a 5, 54 for a 4, 41 for a 3 and 33 for a 2.",
  fmWhyBC:"It hasn’t published a newer set, and we didn’t find an official one for BC, so BC uses the same cutoffs.", fmWhy3:"You scored your own free response. A trained grader might give you fewer points, so treat this as a guide.",
  fmToNext:"{n} more points would reach a {s}.", fmFrT:"Free-response points", fmQn:"Question {n}", fmRescore:"Change my free-response points", fmMcT:"Multiple-choice review", fmLoad:"Loading the exam…", fmLoadErr:"The exam didn’t load. Check your connection and try again.", fmRetry:"Try again"
});
Object.assign(STR.mn, {
  fmTitle:"Бүтэн туршилтын шалгалт", fmSec1:"I хэсэг: Сонгох асуулт", fmSec2:"II хэсэг: Нээлттэй асуулт", fmPartA:"A хэсэг", fmPartB:"B хэсэг",
  fmQs:"{n} асуулт", fmMin:"{n} мин", fmCalcY:"Тооны машинтай", fmCalcN:"Тооны машингүй",
  fmWhich:"Аль шалгалтыг өгөх вэ?", fmLen:"3 цаг 10 минут, дээр нь завсарлага. Хэсгүүдийн хооронд зогсоод өөр өдөр энэ төхөөрөмж дээрээ үргэлжлүүлж болно.",
  fmNeed:"Цаас, харандаагаа бэлд. Нээлттэй асуултын хариуг цаасан дээр бичээд, дараа нь үнэлгээний удирдамжаар өөрөө үнэлнэ.",
  fmStart:"Бүтэн шалгалтыг эхлүүлэх", fmResume:"Шалгалтаа үргэлжлүүлэх", fmResumeD:"Танд дуусаагүй Calculus {ex} шалгалт байна. Дараагийнх: {s}.", fmDrop:"Устгаад шинээр эхлэх", fmDropQ:"Дуусаагүй шалгалтаа устгах уу? Хариултууд тань устана.",
  fmLast:"Сүүлийн дүн", fmLastL:"Calculus {ex}, {d}: ойролцоо оноо {s}", fmSame:"AB, BC тус бүр нэг багц асуулттай тул анхны оролдлого хамгийн үнэн зөв дүнг харуулна. Зарим асуулт хоёуланд нь орсон.",
  fmBegin:"Эхлүүлэх: {p}", fmLater:"Дараа үргэлжлүүлэх", fmDone:"{p} дууслаа.", fmTimeUp:"Цаг дууслаа. {p} дууссан.", fmNoBack:"Жинхэнэ шалгалтын адил дууссан хэсэг рүү буцах боломжгүй.",
  fmBreak:"Завсарлах цаг. Жинхэнэ шалгалтад хоёр хэсгийн хооронд 10 минут завсарлана. Бэлэн болмогцоо эхлүүлээрэй.",
  fmNext:"Дараагийнх: {s}", fmCalcOn:"Энэ хэсэгт график тооны машин хэрэгтэй. Өөрийнхөө эсвэл энэ сайтын тооны машиныг ашигла. Тооны машинаа радиан горимд тавь.", fmCalcOff:"Тооны машинаа хол тавь. Энэ хэсэгт хэрэглэхгүй.",
  fmPaper:"Хариугаа цаасан дээр бичиж, ажиллагаагаа харуул. Аравтын бутархай хариуг гурван орноор өг.", fmClock:"Товч дармагц цаг эхэлнэ.",
  fmEnd:"{p} дуусгах уу?", fmEndQ:"{p} дуусгах уу? Дахин буцаж орох боломжгүй.", fmEndUn:"{p}: {n} асуулт хариулаагүй байна. Дуусгах уу? Дахин буцаж орох боломжгүй.", fmEndFr:"{p}: {n} асуултыг дууссан гэж тэмдэглээгүй байна. Дуусгах уу? Дахин буцаж орох боломжгүй.",
  fmExit:"Шалгалтаас гарах уу? Хариултууд болон үлдсэн цаг тань энэ төхөөрөмж дээр хадгалагдана.",
  fmOnPaper:"Энэ асуултыг цаасан дээр бодож дууссан", fmScoreT:"Нээлттэй асуултаа үнэл", fmScoreD:"Цаасан дээрх бодолтоо шийдэлтэй харьцуулж, зөвхөн тодорхой авсан оноогоо тэмдэглэ. Эргэлзвэл хоосон үлдээ. Шалгагч зөвхөн харагдаж байгаа ажиллагаанд оноо өгдөг.",
  fmScoreOf:"Асуулт {i}/{n}", fmYour:"Таны оноо", fmNextQ:"Дараагийн асуулт", fmPrevQ:"Өмнөх асуулт", fmSee:"Ойролцоо оноогоо харах", fmEmptyQ:"{q}-р асуултад 0 оноо өгсөн байна. Зөв үү?",
  fmEst:"Ойролцоо AP оноо", fmRange:"{a}-аас {b} хүртэл байж болно", fmRange1:"Хамгийн магадлалтай нь {a}", fmPoints:"108-аас {c} оноо", fmMc:"Сонгох асуулт", fmFr:"Нээлттэй асуулт", fmOf:"{b}-аас {a}", fmHalf:"54-өөс {p} оноо",
  fmWhyT:"Энэ тооцоо хэрхэн гардаг вэ", fmWhy1:"Хоёр хэсэг тус бүр онооны тал буюу 54 оноог эзэлнэ.",
  fmWhy2:"College Board онооны босгыг жил бүр шинээр тогтоодог тул жинхэнэ оноог урьдчилан мэдэх боломжгүй. Энэ тооцоо 2012 оны Calculus AB дадлага шалгалтын босгыг ашигласан: 5-д 67, 4-т 54, 3-т 41, 2-т 33 ба түүнээс дээш оноо.",
  fmWhyBC:"Түүнээс шинэ босгыг нийтлээгүй бөгөөд BC-ийн албан ёсны босгыг бид олоогүй тул BC-д ижил босгыг ашиглав.", fmWhy3:"Нээлттэй асуултаа та өөрөө үнэлсэн. Мэргэжлийн шалгагч бага оноо өгч магадгүй тул үүнийг баримжаа гэж үзээрэй.",
  fmToNext:"Дахиад {n} оноо авбал {s} болно.", fmFrT:"Нээлттэй асуултын оноо", fmQn:"{n}-р асуулт", fmRescore:"Нээлттэй асуултын оноогоо засах", fmMcT:"Сонгох асуултын тойм", fmLoad:"Шалгалт ачаалж байна…", fmLoadErr:"Шалгалт ачаалсангүй. Холболтоо шалгаад дахин оролдоно уу.", fmRetry:"Дахин оролдох"
});

/* ---------- exam state ----------
   step: which part is next or running (0-3), 4 = scoring, 5 = finished
   run: the part on screen (answers, marks, time left), saved so that closing the page loses nothing */
const PARTS = [
  { sec: 1, part: "A", calc: false, min: 62 }, { sec: 1, part: "B", calc: true, min: 38 },
  { sec: 2, part: "A", calc: true, min: 30 }, { sec: 2, part: "B", calc: false, min: 60 }
];
const CUTS = [[67, 5], [54, 4], [41, 3], [33, 2], [0, 1]];   // College Board, 2012 Calculus AB practice exam
const SPREAD = 6;                                            // points either way, for the range shown with the estimate
const KEYS = { ex: "pc-fullmock", past: "pc-fullmock-past" };
let st = loadJSON(KEYS.ex, null), scoreAt = 0, note = "", lastSave = 0;
const save = () => saveJSON(KEYS.ex, st);
// a fixed, mixed order, so topics don't come in blocks
const mix = (list, step) => list.map((_, i) => list[(i * step) % list.length]);
const mcFor = (ex, part) => mix(MC.filter(q => q.part === part && (q.lvl === "S" || q.lvl === ex)), part === "A" ? 11 : 5);
const frFor = (ex, part) => FR.filter(p => p.ex.includes(ex) && (!part || p.part === part)).sort((p1, p2) => p1.n - p2.n);
const listFor = i => PARTS[i].sec === 1 ? mcFor(st.ex, PARTS[i].part) : frFor(st.ex, PARTS[i].part);
const partName = i => `${t(PARTS[i].sec === 1 ? "fmSec1" : "fmSec2").split(":")[0]}, ${t("fmPart" + PARTS[i].part)}`;
const running = () => qMode === "full" && qState === "round";
const ptsOf = p => { const sc = st.fr[p.id] || {}; let got = 0; p.parts.forEach((pt, i) => pt.rub.forEach((r, j) => { if ((sc[i] || [])[j]) got += r[0]; })); return got; };
const scoreFor = c => CUTS.find(([min]) => c >= min)[1];
function totals(){
  const mc = st.mc.reduce((n, m) => n + (m.a === MC.find(q => q.id === m.id).a ? 1 : 0), 0), nMc = st.mc.length;
  const fr = frFor(st.ex).reduce((n, p) => n + ptsOf(p), 0);
  const comp = Math.round(mc / nMc * 54 + fr);
  return { mc, nMc, fr, mcPts: Math.round(mc / nMc * 540) / 10, comp, score: scoreFor(comp), low: scoreFor(Math.max(0, comp - SPREAD)), high: scoreFor(comp + SPREAD) };
}

/* ---------- moving through the exam ---------- */
function begin(ex){ st = { ex, step: 0, mc: [], fr: {}, run: null, date: todayKey() }; note = ""; save(); show(); }
function show(){ qMode = "full"; qState = "full"; qExam = st ? st.ex : qExam; renderQ(); quiz.scrollIntoView({ behavior: "instant", block: "start" }); }
function runPart(){
  const i = st.step, list = listFor(i), r = st.run;
  qMode = "full"; initRound(list);                      // resets the test screen
  if (r) { answers = r.answers.slice(); exMarked = new Set(r.marked); exTime = r.time.slice(); qi = Math.min(r.qi, list.length - 1); }
  exCurQi = -1;
  mockEnd = Date.now() + (r ? r.left : PARTS[i].min * 60) * 1000;
  keep(); mockTimer = setInterval(tickMock, 1000); renderQ();
}
function keep(){
  if (!running() || !st || st.step > 3) return;
  st.run = { answers: answers.slice(), marked: [...exMarked], time: exTime.slice(), qi, left: Math.max(0, Math.round((mockEnd - Date.now()) / 1000)) };
  lastSave = Date.now(); save();
}
function partDone(){
  const i = st.step, list = round;
  if (PARTS[i].sec === 1) list.forEach((q, k) => {
    st.mc.push({ id: q.id, a: answers[k], ms: exTime[k] || 0, m: exMarked.has(k) ? 1 : 0 });
    recordAnswer(q.tp, answers[k] === q.a);
  });
  note = t(Date.now() >= mockEnd ? "fmTimeUp" : "fmDone", { p: partName(i) });
  st.run = null; st.step++; scoreAt = 0; save(); show();
}
function finish(){
  const r = totals(), past = loadJSON(KEYS.past, []);
  const rec = { date: todayKey(), ex: st.ex, mc: r.mc, fr: r.fr, comp: r.comp, score: r.score };
  if (st.step === 5) past.pop();                         // points were changed after finishing
  past.push(rec); st.step = 5; save();
  setPast(past); if (TG.persistFullMock) TG.persistFullMock(getPast());
  showResults();
}
const getPast = () => loadJSON(KEYS.past, []);
const setPast = list => saveJSON(KEYS.past, (Array.isArray(list) ? list : []).slice(-10));
function showResults(){
  // hand the 42 answers to the normal results page, which also gives the review screens
  round = st.mc.map(m => MC.find(q => q.id === m.id)); answers = st.mc.map(m => m.a); exTime = st.mc.map(m => m.ms);
  exMarked = new Set(st.mc.map((m, i) => m.m ? i : -1).filter(i => i >= 0)); exElim = {}; exElimMode = false; exReview = false; resFilter = "all"; exCurQi = -1;
  qMode = "full"; qState = "done"; qi = round.length; renderQ(); quiz.scrollIntoView({ behavior: "instant", block: "start" });
}

/* ---------- screens ---------- */
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const planTable = now => `<div class="fm-plan">${[1, 2].map(sec => `<h4>${t(sec === 1 ? "fmSec1" : "fmSec2")}</h4>` + PARTS.map((p, i) => p.sec !== sec ? "" :
  `<div class="fm-row${i === now ? " now" : now !== undefined && i < now ? " past" : ""}"><b>${t("fmPart" + p.part)}</b><span>${t("fmQs", { n: [29, 13, 2, 4][i] })}</span><span>${t("fmMin", { n: p.min })}</span><span>${t(p.calc ? "fmCalcY" : "fmCalcN")}</span></div>`).join("")).join("")}</div>`;
const nextLabel = () => st.step < 4 ? partName(st.step) : t("fmScoreT");
function setup(box){
  const open = st && st.step < 5, past = getPast(), last = past[past.length - 1];
  box.innerHTML = (open ? `<div class="fm-card"><p>${t("fmResumeD", { ex: st.ex, s: nextLabel() })}</p><div class="navrow"><button class="btn" type="button" id="fmGo">${t("fmResume")}</button><button class="btn ghost" type="button" id="fmDrop">${t("fmDrop")}</button></div></div>`
    : `<div class="field"><span>${t("fmWhich")}</span><div class="chips" id="fmEx" role="group"></div></div>${planTable()}
      <p class="hint">${t("fmLen")}</p><p class="hint">${t("fmNeed")}</p><p class="hint">${t("fmSame")}</p>
      <button class="btn" type="button" id="fmGo">${t("fmStart")}</button>`)
    + (last ? `<p class="fm-last"><b>${t("fmLast")}</b> <span>${esc(t("fmLastL", { ex: last.ex, d: last.date, s: last.score }))}</span>${st && st.step === 5 ? ` <button type="button" class="btn-sm" id="fmSeeLast">${t("resOpen")}</button>` : ""}</p>` : "");
  if (!open) {
    const ex = [{ id: "AB", label: "Calculus AB" }, { id: "BC", label: "Calculus BC" }];
    chips(document.getElementById("fmEx"), ex, ex.findIndex(o => o.id === qExam), i => { qExam = ex[i].id; setup(box); }, "chip sans");
  }
  document.getElementById("fmGo").onclick = () => TG.needAccount("whyExam", () => { if (!(st && st.step < 5)) begin(qExam); else if (st.run) runPart(); else { note = ""; show(); } });
  const d = document.getElementById("fmDrop"); if (d) d.onclick = () => { if (confirm(t("fmDropQ"))) { st = null; saveJSON(KEYS.ex, null); setup(box); } };
  const s = document.getElementById("fmSeeLast"); if (s) s.onclick = showResults;
}
// between parts, and while scoring
function screen(){
  if (!st || st.step > 4) { qState = "setup"; renderSetup(); return; }
  if (st.step === 4) { scoring(); return; }
  const i = st.step, p = PARTS[i];
  quiz.innerHTML = `<p class="eyebrow">${t("fmTitle")} · Calculus ${st.ex}</p>
    ${note ? `<p class="tip">${note} ${t("fmNoBack")}</p>` : ""}
    ${i === 2 && note ? `<p>${t("fmBreak")}</p>` : ""}
    <h3 class="ptitle">${i ? t("fmNext", { s: partName(i) }) : partName(i)}</h3>
    ${planTable(i)}
    <p>${t(p.calc ? "fmCalcOn" : "fmCalcOff")}</p>${p.sec === 2 ? `<p>${t("fmPaper")}</p>` : ""}<p class="hint">${t("fmClock")}</p>
    <div class="navrow"><button class="btn" type="button" id="fmRun">${t("fmBegin", { p: t("fmPart" + p.part) })}</button><button class="btn ghost" type="button" id="fmLaterB">${t("fmLater")}</button></div>`;
  document.getElementById("fmRun").onclick = runPart;
  document.getElementById("fmLaterB").onclick = () => { qState = "setup"; renderQ(); };
}
function partsHtml(p, scoringOn){
  const sc = st.fr[p.id] || {};
  return `<h3 class="ptitle frp-title">${t("fmQn", { n: p.n })}: ${L(p.t)}</h3><div class="frp-setup"><p>${L(p.setup)}${scoringOn ? mnBtn([p.t, p.setup]) : ""}</p>${p.fig ? p.fig() : ""}</div>
    <div class="frp-parts">${p.parts.map((pt, i) => `<div class="frp-part"><div class="frp-q"><span class="frp-letter">(${"abcd"[i]})</span><div>${L(pt.q)}${scoringOn ? ` <span class="frp-pts">${t("frpPts", { n: pt.rub.length })}</span>${mnBtn(pt.q)}` : ""}</div></div>
      ${scoringOn ? `<div class="frp-sol"><p class="eyebrow">${t("frpSolution")}</p>${pt.sol.map(l => `<div class="m">${fx(L(l))}</div>`).join("")}${mnBtn(pt.sol, fx)}
        <p class="eyebrow" style="margin-top:12px">${t("frpScore")}</p>
        ${pt.rub.map((r, j) => `<label class="frp-rub"><input type="checkbox" data-i="${i}" data-j="${j}" ${(sc[i] || [])[j] ? "checked" : ""}><span><b>${t("frpPts", { n: r[0] })}</b> ${fx(L(r[1]))}</span></label>`).join("")}${mnBtn(pt.rub.map(r => r[1]), fx)}</div>` : ""}</div>`).join("")}</div>`;
}
function scoring(){
  const list = frFor(st.ex), p = list[scoreAt], last = scoreAt === list.length - 1;
  quiz.innerHTML = `<p class="eyebrow">${t("fmTitle")} · Calculus ${st.ex}</p>
    ${note && scoreAt === 0 ? `<p class="tip">${note}</p>` : ""}
    <h3 class="ptitle">${t("fmScoreT")}</h3><p>${t("fmScoreD")}</p>
    <p class="qmeta"><span>${t("fmScoreOf", { i: scoreAt + 1, n: list.length })}</span></p><div class="progress"><i style="width:${(scoreAt + 1) / list.length * 100}%"></i></div>
    <div class="fm-paper">${partsHtml(p, true)}<div class="frp-total"><span>${t("fmYour")}</span><b id="fmPts">${ptsOf(p)} / 9</b></div>${rpBtn("fm", p.id)}</div>
    <div class="navrow">${scoreAt ? `<button class="btn ghost" type="button" id="fmPrev">${t("fmPrevQ")}</button>` : ""}<button class="btn" type="button" id="fmNextB">${last ? t("fmSee") : t("fmNextQ")}</button></div>`;
  quiz.querySelectorAll("input[type=checkbox]").forEach(cb => cb.onchange = () => {
    const sc = st.fr[p.id] = st.fr[p.id] || {}, arr = sc[cb.dataset.i] = sc[cb.dataset.i] || [];
    arr[+cb.dataset.j] = cb.checked; save(); document.getElementById("fmPts").textContent = `${ptsOf(p)} / 9`;
  });
  const go = k => { scoreAt = k; scoring(); quiz.scrollIntoView({ behavior: "instant", block: "start" }); };
  const pv = document.getElementById("fmPrev"); if (pv) pv.onclick = () => go(scoreAt - 1);
  document.getElementById("fmNextB").onclick = () => { if (!ptsOf(p) && !confirm(t("fmEmptyQ", { q: p.n }))) return; if (last) finish(); else go(scoreAt + 1); };
}
TG.rpSource.fm = id => { const p = frFor(st.ex).find(q => q.id === id); return { id, where: `${t("fmTitle")} ${st.ex}`, q: `${L(p.t)}. ${L(p.setup)}` }; };
// one free-response question on the full-screen test page
function paperCard(){
  const p = round[qi];
  exEl("exBody").innerHTML = `<div class="ex-card"><div class="ex-head"><span class="ex-num">${p.n}</span>
      <button type="button" class="ex-mark ${exMarked.has(qi) ? "on" : ""}" id="exMark" aria-pressed="${exMarked.has(qi)}"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 3h12v18l-6-5-6 5z" fill="${exMarked.has(qi) ? "#9C2F2F" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>${t("exMark")}</button></div>
    <div class="fm-fr">${partsHtml(p, false)}<p class="hint">${t("fmPaper")}</p>
      <label class="fm-check"><input type="checkbox" id="fmPaperDone" ${answers[qi] !== null ? "checked" : ""}><span>${t("fmOnPaper")}</span></label></div></div>`;
  exEl("exMark").onclick = () => { exMarked.has(qi) ? exMarked.delete(qi) : exMarked.add(qi); renderExam(); };
  document.getElementById("fmPaperDone").onchange = ev => { answers[qi] = ev.target.checked ? 0 : null; keep(); if (!exEl("exPop").hidden) renderExPop(); };
}
// adds the estimate above the normal results page
function decorate(){
  const r = totals(), next = [...CUTS].reverse().find(([min]) => min > r.comp), pct = c => c / 108 * 100;
  const seg = [[0, 33, 1], [33, 41, 2], [41, 54, 3], [54, 67, 4], [67, 108, 5]];
  const box = document.createElement("div"); box.className = "fm-res";
  box.innerHTML = `<div class="fm-est"><p class="fm-estl">${t("fmEst")}</p><p class="fm-big">${r.score}</p><p class="fm-range">${r.low === r.high ? t("fmRange1", { a: r.score }) : t("fmRange", { a: r.low, b: r.high })}</p></div>
    <div class="fm-side">
      <p class="fm-comp"><b>${t("fmPoints", { c: r.comp })}</b>${next ? ` · ${t("fmToNext", { n: next[0] - r.comp, s: next[1] })}` : ""}</p>
      <div class="fm-scale" aria-hidden="true">${seg.map(([lo, hi, s]) => `<span style="width:${pct(hi - lo)}%" class="${s === r.score ? "on" : ""}">${s}</span>`).join("")}<i style="left:${pct(r.comp)}%"></i></div>
      <div class="fm-row"><b>${t("fmMc")}</b><span>${t("fmOf", { a: r.mc, b: r.nMc })}</span><span>${t("fmHalf", { p: r.mcPts })}</span></div>
      <div class="fm-row"><b>${t("fmFr")}</b><span>${t("fmOf", { a: r.fr, b: 54 })}</span><span>${t("fmHalf", { p: r.fr })}</span></div>
    </div>
    <div class="fm-why"><h4>${t("fmWhyT")}</h4><p>${t("fmWhy1")} ${t("fmWhy2")} ${st.ex === "BC" ? t("fmWhyBC") + " " : ""}${t("fmWhy3")}</p></div>
    <div class="fm-frs"><h3 class="ptitle">${t("fmFrT")}</h3>${frFor(st.ex).map(p => `<div class="fm-row"><b>${t("fmQn", { n: p.n })}</b><span>${L(p.t)}</span><span>${ptsOf(p)} / 9</span></div>`).join("")}
      <button class="btn ghost" type="button" id="fmRe">${t("fmRescore")}</button></div>
    <h3 class="ptitle">${t("fmMcT")}</h3>`;
  const eb = quiz.querySelector(".eyebrow"); eb.textContent = `${t("fmTitle")} · Calculus ${st.ex}`; eb.after(box);
  document.getElementById("fmRe").onclick = () => { scoreAt = 0; note = ""; qState = "full"; scoring(); quiz.scrollIntoView({ behavior: "instant", block: "start" }); };
}

window.addEventListener("pagehide", keep);
document.addEventListener("visibilitychange", () => { if (document.hidden) keep(); });

/* what index.html calls */
TG.fullMock = {
  setup, screen, decorate, paperCard, partDone, keep, getPast, setPast,
  isPaper: () => running() && PARTS[st.step] && PARTS[st.step].sec === 2,
  calcOk: () => qState === "review" ? MC.includes(round[qi]) && round[qi].part === "B" : !!(PARTS[st.step] && PARTS[st.step].calc),
  title: () => running() ? partName(st.step) : t("fmTitle"),
  tick: () => { if (Date.now() - lastSave > 5000) keep(); },
  confirmEnd: un => confirm(t(!un ? "fmEndQ" : PARTS[st.step].sec === 1 ? "fmEndUn" : "fmEndFr", { n: un, p: partName(st.step) })),
  leave: () => { if (!confirm(t("fmExit"))) return; keep(); clearInterval(mockTimer); mockTimer = null; exitExam(); exCurQi = -1; qState = "setup"; renderQ(); },
  forget: () => { st = null; try { Object.values(KEYS).forEach(k => localStorage.removeItem(k)); } catch (err) {} }
};
})();
