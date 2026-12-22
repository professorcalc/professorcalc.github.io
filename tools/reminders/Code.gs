/* Professor Calc: weekly email reminders.
   Runs in Google Apps Script, attached to a private Google Sheet that holds the list of students who opted in.
   Built by tools/reminders/build.mjs. Change sender.js, not Code.gs.

   Safe by default: nothing goes to students until you choose "Turn weekly emails ON" in the Sheet's menu. */

const SITE = "https://professorcalc.com/";
const FIREBASE_KEY = "AIzaSyBA27tkFnGDOBONMWhqHoYosJREZwN9D1E"; // public web key, the same one that is in the site's code
const ZONE = "Asia/Ulaanbaatar";
const EXAM_DAY = "2027-05-10";
const SEND_HOUR = 18;       // Sundays, 6 PM in Ulaanbaatar
const CATCH_UP_DAYS = 3;    // Google allows 100 emails a day, so a long list finishes on Monday to Wednesday
const KEEP_FREE = 5;        // emails left unused each day, so you can still send yourself a test
const COLS = ["uid", "email", "language", "stop code", "signed up", "last email"];
const WEEKS = [
  {"d":"2026-12-27","t":{"en":"Evaluating limits algebraically","mn":"Хязгаарыг алгебрын аргаар бодох"},"i":{"en":"Always try direct substitution first. If you get a number, that’s the limit. If you get 0/0, the expression needs rewriting before you can substitute.","mn":"Эхлээд шууд орлуулж үз. Тоо гарвал тэр нь хязгаар. 0/0 гарвал орлуулахаасаа өмнө илэрхийллийг өөрчилж бичих хэрэгтэй."},"w":{"en":"0/0 doesn’t mean the limit is 0 or undefined. It means “keep working.”","mn":"0/0 нь хязгаар 0 эсвэл тодорхойгүй гэсэн үг биш. “Үргэлжлүүлэн бод” гэсэн үг."},"u":"limits.html#lesson-2"},
  {"d":"2027-01-03","t":{"en":"Limits involving infinity","mn":"Хязгааргүйтэй холбоотой хязгаар"},"i":{"en":"A limit as x → ±∞ describes end behavior and gives horizontal asymptotes. A limit that blows up to ±∞ as x → a signals a vertical asymptote at x = a.","mn":"x → ±∞ үеийн хязгаар нь төгсгөлийн төлөвийг харуулж, хэвтээ асимптотыг өгнө. x → a үед ±∞ руу тэмүүлбэл x = a дээр босоо асимптот байна."},"w":{"en":"As x → ∞, exponentials beat polynomials, and polynomials beat logarithms.","mn":"x → ∞ үед илтгэгч функц олон гишүүнтээс, олон гишүүнт логарифмаас хурдан өснө."},"u":"limits.html#lesson-3"},
  {"d":"2027-01-10","t":{"en":"Continuity","mn":"Тасралтгүй чанар"},"i":{"en":"f is continuous at x = a when f(a) exists, the limit as x → a exists, and the two are equal. Polynomials, exponentials, sine and cosine are continuous everywhere.","mn":"f(a) оршин байх, x → a үеийн хязгаар оршин байх, хоёр нь тэнцүү байх үед f нь x = a дээр тасралтгүй. Олон гишүүнт, илтгэгч, синус, косинус функцүүд хаа сайгүй тасралтгүй."},"w":{"en":"On the free response, state all three conditions. “It looks connected” earns no points.","mn":"Нээлттэй хариултад гурван нөхцөлийг бүгдийг бич. “Холбогдсон харагдаж байна” гэвэл оноо авахгүй."},"u":"limits.html#lesson-4"},
  {"d":"2027-01-17","t":{"en":"The derivative as a limit","mn":"Уламжлал ба хязгаар"},"i":{"en":"The derivative f′(a) is the slope of the tangent line at x = a. It’s defined as the limit of the difference quotient [f(a + h) − f(a)]/h as h → 0, and it measures the instantaneous rate of change.","mn":"f′(a) уламжлал нь x = a дээрх шүргэгч шулууны налалт. Үүнийг h → 0 үеийн [f(a + h) − f(a)]/h ялгаварт харьцааны хязгаараар тодорхойлдог бөгөөд агшин зуурын өөрчлөлтийн хурдыг хэмждэг."},"w":{"en":"Differentiable implies continuous, but not the other way around. |x| is continuous at 0 but has a corner, so it has no derivative there.","mn":"Дифференциалчлагдах бол тасралтгүй, гэхдээ эсрэгээрээ биш. |x| нь 0 дээр тасралтгүй ч өнцөгтэй тул тэнд уламжлалгүй."},"u":"derivatives.html#lesson-1"},
  {"d":"2027-01-24","t":{"en":"Product and quotient rules","mn":"Үржвэр ба ноогдворын дүрэм"},"i":{"en":"For a product, (uv)′ = u′v + uv′. For a quotient, (u/v)′ = (u′v − uv′)/v². The order matters in the quotient rule because of the minus sign.","mn":"Үржвэрт (uv)′ = u′v + uv′. Ноогдворт (u/v)′ = (u′v − uv′)/v². Хасах тэмдэгтэй тул ноогдворын дүрэмд дараалал чухал."},"w":{"en":"The derivative of a product is NOT the product of the derivatives.","mn":"Үржвэрийн уламжлал нь уламжлалуудын үржвэр БИШ."},"u":"derivatives.html#lesson-3"},
  {"d":"2027-01-31","t":{"en":"The chain rule","mn":"Гинжин дүрэм"},"i":{"en":"For a composition f(g(x)), differentiate the outside function, keep the inside the same, then multiply by the derivative of the inside: f′(g(x)) · g′(x).","mn":"f(g(x)) давхар функцэд гаднах функцийг дифференциалчилж, дотоод функцийг хэвээр үлдээгээд, дотоодын уламжлалаар үржүүлнэ: f′(g(x)) · g′(x)."},"w":{"en":"Forgetting the inner derivative is the most common chain rule mistake. Always ask: is there anything inside?","mn":"Дотоод уламжлалыг мартах нь гинжин дүрмийн хамгийн түгээмэл алдаа. Үргэлж “дотор нь юм байна уу?” гэж асуу."},"u":"derivatives.html#lesson-4"},
  {"d":"2027-02-07","t":{"en":"Implicit differentiation","mn":"Далд уламжлал"},"i":{"en":"When y isn’t solved for, differentiate both sides with respect to x and treat y as a function of x. Each time you differentiate an expression in y, multiply by dy/dx.","mn":"y ялгагдаагүй үед хоёр талыг x-ээр дифференциалчилж, y-г x-ийн функц гэж үзнэ. y-тэй илэрхийллийг дифференциалчлах бүрт dy/dx-ээр үржүүл."},"w":{"en":"Product terms like xy need the product rule: d/dx (xy) = y + x · dy/dx.","mn":"xy зэрэг үржвэрт үржвэрийн дүрэм хэрэгтэй: d/dx (xy) = y + x · dy/dx."},"u":"derivatives.html#lesson-5"},
  {"d":"2027-02-14","t":{"en":"Inverse functions and inverse trig","mn":"Урвуу функц ба урвуу тригонометр"},"i":{"en":"If g is the inverse of f, then g′(b) = 1/f′(a), where f(a) = b. The derivatives of the inverse trig functions come from this idea.","mn":"g нь f-ийн урвуу бол f(a) = b байх үед g′(b) = 1/f′(a). Урвуу тригонометрийн функцүүдийн уламжлал үүнээс гардаг."},"w":{"en":"g′(b) uses f′ at a, not at b. Swap the coordinates first.","mn":"g′(b)-д f′-ийг b дээр биш, a дээр авна. Эхлээд координатуудаа солих хэрэгтэй."},"u":"derivatives.html#lesson-6"},
  {"d":"2027-02-21","t":{"en":"Higher derivatives and L’Hôpital’s rule","mn":"Дээд эрэмбийн уламжлал ба Лопиталийн дүрэм"},"i":{"en":"The second derivative f″ is the derivative of f′, and measures how the slope changes. L’Hôpital’s rule: if a limit gives 0/0 or ∞/∞, the limit of f/g equals the limit of f′/g′.","mn":"f″ хоёрдугаар уламжлал нь f′-ийн уламжлал бөгөөд налалт хэрхэн өөрчлөгдөхийг хэмжинэ. Лопиталийн дүрэм: хязгаар 0/0 эсвэл ∞/∞ гарвал f/g-ийн хязгаар нь f′/g′-ийн хязгаартай тэнцүү."},"w":{"en":"On the free response, show that the limit is 0/0 or ∞/∞ before you apply L’Hôpital.","mn":"Нээлттэй хариултад Лопиталийн дүрмийг хэрэглэхээс өмнө хязгаар 0/0 эсвэл ∞/∞ гэдгийг харуул."},"u":"derivatives.html#lesson-7"},
  {"d":"2027-02-28","t":{"en":"Related rates","mn":"Холбоот хурд"},"i":{"en":"When two quantities are linked by an equation and both change over time, differentiate the equation with respect to t to link their rates.","mn":"Хоёр хэмжигдэхүүн тэгшитгэлээр холбогдож, хоёулаа хугацаагаар өөрчлөгдвөл тэгшитгэлийг t-ээр дифференциалчилж хурдуудыг холбоно."},"w":{"en":"Plugging in numbers before differentiating turns changing quantities into constants, and their rates become 0.","mn":"Дифференциалчлахаас өмнө тоо орлуулбал өөрчлөгдөх хэмжигдэхүүн тогтмол болж, хурд нь 0 болно."},"u":"applications.html#lesson-2"},
  {"d":"2027-03-07","t":{"en":"MVT, EVT and where f increases","mn":"ДУТ, экстремумын теорем ба өсөлт"},"i":{"en":"MVT: if f is continuous on [a, b] and differentiable on (a, b), some c has f′(c) equal to the average rate of change. EVT: a continuous function on a closed interval has an absolute max and min. f increases where f′ > 0 and decreases where f′ < 0.","mn":"ДУТ: f нь [a, b] дээр тасралтгүй, (a, b) дээр дифференциалчлагдах бол f′(c) нь өөрчлөлтийн дундаж хурдтай тэнцүү байх c олдоно. Экстремумын теорем: битүү интервал дээрх тасралтгүй функц абсолют максимум, минимумтай. f′ > 0 үед f өснө, f′ < 0 үед буурна."},"w":{"en":"A critical point isn’t automatically an extremum. x³ has a horizontal tangent at 0 but no max or min there.","mn":"Критик цэг бүр экстремум биш. x³ нь 0 дээр хэвтээ шүргэгчтэй ч тэнд максимум, минимум байхгүй."},"u":"applications.html#lesson-4","bc":{"t":{"en":"Integration by parts and partial fractions","mn":"Хэсэгчлэн интегралчлах ба хялбар бутархай"},"u":"integrals.html#lesson-5"}},
  {"d":"2027-03-14","t":{"en":"Concavity and the second derivative","mn":"Гүдгэр чанар ба хоёрдугаар уламжлал"},"i":{"en":"f is concave up where f″ > 0 (slopes increasing) and concave down where f″ < 0. A point of inflection is where the concavity changes.","mn":"f″ > 0 үед f дээшээ гүдгэр (налалт өсөх), f″ < 0 үед доошоо гүдгэр. Гүдгэр чанар солигдох цэгийг гулзайлтын цэг гэнэ."},"w":{"en":"Reading a graph of f′: where f′ increases, f is concave up, and the peaks and valleys of f′ are inflection points of f.","mn":"f′-ийн графикийг уншихад: f′ өсөх хэсэгт f дээшээ гүдгэр, f′-ийн оргил, хотгорууд нь f-ийн гулзайлтын цэгүүд."},"u":"applications.html#lesson-5","bc":{"t":{"en":"Improper integrals","mn":"Өргөтгөсөн интеграл"},"u":"integrals.html#lesson-6"}},
  {"d":"2027-03-21","t":{"en":"Optimization","mn":"Оновчлол"},"i":{"en":"To maximize or minimize a quantity, write it as a function of one variable, then find its absolute extremum on the allowed interval.","mn":"Хэмжигдэхүүнийг хамгийн их эсвэл бага болгохын тулд нэг хувьсагчийн функцээр бичээд зөвшөөрөгдөх интервал дээрх абсолют экстремумыг ол."},"w":{"en":"Don’t forget the domain. A critical point outside it doesn’t count.","mn":"Тодорхойлогдох мужаа бүү март. Түүнээс гадуурх критик цэг тооцогдохгүй."},"u":"applications.html#lesson-6","bc":{"t":{"en":"Series and convergence","mn":"Цуваа ба нийлэлт"},"u":"series.html#lesson-1"}},
  {"d":"2027-03-28","t":{"en":"Riemann sums and the definite integral","mn":"Риманы нийлбэр ба тодорхой интеграл"},"i":{"en":"A definite integral is the limit of Riemann sums: the signed area between the curve and the x-axis. Area below the axis counts as negative.","mn":"Тодорхой интеграл нь Риманы нийлбэрийн хязгаар: муруй ба x тэнхлэгийн хоорондох тэмдэгтэй талбай. Тэнхлэгээс доорх талбай сөрөг тооцогдоно."},"w":{"en":"Subintervals from a table can have different widths. Multiply each height by its own width.","mn":"Хүснэгтийн хэсгүүд өөр өөр өргөнтэй байж болно. Өндөр бүрийг өөрийн өргөнөөр үржүүл."},"u":"integrals.html#lesson-1","bc":{"t":{"en":"Convergence tests","mn":"Нийлэлтийн шалгуурууд"},"u":"series.html#lesson-2"}},
  {"d":"2027-04-04","t":{"en":"The Fundamental Theorem of Calculus","mn":"Калкулусын үндсэн теорем"},"i":{"en":"Part 1: d/dx ∫ₐˣ f(t) dt = f(x), so accumulation functions undo derivatives. Part 2: ∫ₐᵇ f(x) dx = F(b) − F(a) for any antiderivative F.","mn":"1-р хэсэг: d/dx ∫ₐˣ f(t) dt = f(x), тиймээс хуримтлалын функц уламжлалыг буцаана. 2-р хэсэг: аливаа F эх функцэд ∫ₐᵇ f(x) dx = F(b) − F(a)."},"w":{"en":"Net change: ∫ₐᵇ f′(x) dx = f(b) − f(a). That’s how you get an amount from a rate, like total water from a flow rate.","mn":"Цэвэр өөрчлөлт: ∫ₐᵇ f′(x) dx = f(b) − f(a). Урсгалын хурдаас нийт усны хэмжээ олох гэх мэт хурдаас хэмжээг ингэж олно."},"u":"integrals.html#lesson-2","bc":{"t":{"en":"Taylor polynomials and error","mn":"Тейлорын олон гишүүнт ба алдаа"},"u":"series.html#lesson-3"}},
  {"d":"2027-04-11","t":{"en":"u-substitution","mn":"u-орлуулга"},"i":{"en":"u-substitution reverses the chain rule. Look for an inside function whose derivative also appears, up to a constant.","mn":"u-орлуулга нь гинжин дүрмийг буцаана. Уламжлал нь (тогтмол хүртэл нарийвчлалтай) мөн байгаа дотоод функцийг хай."},"w":{"en":"If you switch the limits to u-values, don’t substitute back at the end.","mn":"Хязгаарыг u-ийн утга болгосон бол төгсгөлд нь буцааж орлуулахгүй."},"u":"integrals.html#lesson-4","bc":{"t":{"en":"Power series","mn":"Зэрэгт цуваа"},"u":"series.html#lesson-4"}},
  {"d":"2027-04-18","t":{"en":"Differential equations","mn":"Дифференциал тэгшитгэл"},"i":{"en":"A differential equation relates a function to its derivative. Slope fields show the slope at each point, and separation of variables finds exact solutions.","mn":"Дифференциал тэгшитгэл нь функцийг уламжлалтай нь холбодог. Налалтын талбар цэг бүрийн налалтыг харуулж, хувьсагч салгах аргаар яг шийдийг олно."},"w":{"en":"Adding + C at the end instead of right after integrating gives a wrong solution.","mn":"+ C-г интегралчилсны дараа биш, хамгийн сүүлд нэмбэл буруу шийд гарна."},"u":"applications.html#lesson-7","bc":{"t":{"en":"Parametric and vector motion","mn":"Параметрт ба вектор хөдөлгөөн"},"u":"series.html#lesson-5"}},
  {"d":"2027-04-25","t":{"en":"Area and volume","mn":"Талбай ба эзлэхүүн"},"i":{"en":"Area between curves is ∫(top − bottom) dx. Volumes come from adding up slices: discs and washers for solids of revolution, and known cross-sections for other solids.","mn":"Муруйнуудын хоорондох талбай нь ∫(дээд − доод) dx. Эзлэхүүнийг зүсмэлүүдийг нэмж олно: эргэлтийн биетэд диск, цагираг, бусад биетэд мэдэгдэх огтлол."},"w":{"en":"For washers, use π(R² − r²), not π(R − r)².","mn":"Цагирагт π(R − r)² биш, π(R² − r²)-г хэрэглэ."},"u":"applications.html#lesson-8","bc":{"t":{"en":"Polar curves","mn":"Туйлын муруй"},"u":"series.html#lesson-6"}},
  {"d":"2027-05-02","t":{"en":"The IVT and the Squeeze Theorem","mn":"Завсрын утгын ба хавчих теорем"},"i":{"en":"IVT: if f is continuous on [a, b], it takes every value between f(a) and f(b). Squeeze: if g ≤ f ≤ h near a, and g and h have the same limit L, then f has limit L too.","mn":"Завсрын утгын теорем: f нь [a, b] дээр тасралтгүй бол f(a), f(b)-ийн хоорондох бүх утгыг авна. Хавчих теорем: a-ийн орчимд g ≤ f ≤ h бөгөөд g, h ижил L хязгаартай бол f-ийн хязгаар мөн L."},"w":{"en":"The IVT says a value is reached. It doesn’t say where, or how many times.","mn":"Завсрын утгын теорем утга авна гэж хэлдэг. Хаана, хэдэн удаа гэдгийг хэлэхгүй."},"u":"limits.html#lesson-5"},
  {"d":"2027-05-09","last":true}
];

const TEXT = {
  en: {
    subject: "{n} days to AP Calc: {t}", subjectLast: "The AP Calc exam is tomorrow",
    left: "{n} days until the AP Calculus exam", leftLast: "The AP Calculus exam is tomorrow, 8:00 AM",
    week: "This week’s idea", watch: "Watch out:", lesson: "Read the lesson", bc: "Taking BC? Also look at:",
    plan: "Open the site and do your to-do list for this week",
    last: "Skim your formula sheet once, pack your calculator and pencils, and go to bed early. You’ve done the work. Good luck!",
    formulas: "Open the formula sheet",
    why: "You’re getting this because you turned on weekly reminders at professorcalc.com. It’s one email a week until the exam.",
    stop: "Stop these emails"
  },
  mn: {
    subject: "AP Calc хүртэл {n} хоног: {t}", subjectLast: "AP Calc шалгалт маргааш",
    left: "AP Calculus шалгалт хүртэл {n} хоног үлдлээ", leftLast: "AP Calculus шалгалт маргааш 08:00 цагт",
    week: "Энэ долоо хоногийн сэдэв", watch: "Анхаар:", lesson: "Хичээлийг унших", bc: "BC өгөх үү? Үүнийг бас үзээрэй:",
    plan: "Сайтаа нээгээд энэ долоо хоногийн хийх зүйлсээ хийгээрэй",
    last: "Томьёоны хуудсаа нэг гүйлгэж хараад, тооны машин, харандаагаа бэлдээд, эрт унтаарай. Та сайн бэлдсэн. Амжилт хүсье!",
    formulas: "Томьёоны хуудсыг нээх",
    why: "Та professorcalc.com дээр долоо хоног тутмын сануулгыг асаасан тул энэ имэйлийг авч байна. Шалгалт хүртэл долоо хоногт нэг л имэйл ирнэ.",
    stop: "Имэйл авахаа болих"
  }
};

/* ---------- menu in the Sheet ---------- */
function onOpen(){
  SpreadsheetApp.getUi().createMenu("Professor Calc")
    .addItem("1. Set up", "setUp")
    .addItem("2. Send me a test email", "sendTest")
    .addSeparator()
    .addItem("Turn weekly emails ON", "turnOn")
    .addItem("Pause weekly emails", "pause")
    .addItem("Status", "status")
    .addToUi();
}
const props = () => PropertiesService.getScriptProperties();
const say = msg => SpreadsheetApp.getUi().alert(msg);

function setUp(){
  const book = SpreadsheetApp.getActiveSpreadsheet();
  props().setProperty("SHEET", book.getId());
  if (!props().getProperty("MODE")) props().setProperty("MODE", "paused");
  const sheet = list();
  sheet.getRange(1, 1, 1, COLS.length).setValues([COLS]).setFontWeight("bold");
  sheet.setFrozenRows(1);
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === "sendDue").forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("sendDue").timeBased().everyDays(1).atHour(SEND_HOUR).inTimezone(ZONE).create();
  say("Set up. No students will get an email until you choose “Turn weekly emails ON”.");
}
function turnOn(){
  const ui = SpreadsheetApp.getUi(), n = rows().length;
  const ok = ui.alert("Turn weekly emails ON?", `${n} student(s) have opted in so far. They, and anyone who opts in later, will get one email every Sunday evening until the exam.`, ui.ButtonSet.YES_NO);
  if (ok !== ui.Button.YES) return;
  props().setProperty("MODE", "on"); say("Weekly emails are ON.");
}
function pause(){ props().setProperty("MODE", "paused"); say("Weekly emails are paused. Nobody will get an email until you turn them on again."); }
function status(){
  const n = rows().length, room = (100 - KEEP_FREE) * (CATCH_UP_DAYS + 1);
  say(`Weekly emails are ${props().getProperty("MODE") === "on" ? "ON" : "PAUSED"}.\nStudents opted in: ${n}\nEmails you can still send today: ${MailApp.getRemainingDailyQuota()}`
    + (n > room * .8 ? `\n\nThe list is close to the most this free setup can handle (${room}).` : ""));
}
function sendTest(){
  const me = Session.getEffectiveUser().getEmail(), today = day(new Date());
  const wk = WEEKS.find(w => w.d >= today) || WEEKS[WEEKS.length - 1];
  ["en", "mn"].forEach(lang => send(me, lang, wk, "test"));
  say(`Two test emails (English and Mongolian) were sent to ${me}. The stop link in a test doesn’t do anything.`);
}

/* ---------- the list of students ---------- */
function list(){
  const book = SpreadsheetApp.openById(props().getProperty("SHEET"));
  const sheet = book.getSheetByName("Students") || book.insertSheet("Students");
  sheet.getRange("A:F").setNumberFormat("@"); // plain text, so an address can never be read as a formula
  return sheet;
}
function rows(sheet){
  const s = sheet || list(), n = s.getLastRow() - 1;
  return n < 1 ? [] : s.getRange(2, 1, n, COLS.length).getDisplayValues()
    .map((r, i) => ({ row: i + 2, uid: r[0], email: r[1], lang: r[2], code: r[3], joined: r[4], last: r[5] }));
}
const day = d => Utilities.formatDate(d, ZONE, "yyyy-MM-dd");
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/* ---------- requests from the site ---------- */
function doPost(e){
  let out;
  try { out = handle(JSON.parse(e.postData.contents)); }
  catch (err) { console.error(err); out = { ok: false, error: "server" }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function handle(req){
  if (req.action === "stop") {
    const code = String(req.code || "");
    if (!/^[0-9a-f]{64}$/.test(code)) return { ok: false, error: "code" };
    remove(r => r.code === code);
    return { ok: true, on: false }; // same answer whether or not the code was on the list
  }
  if (!["status", "on", "off"].includes(req.action)) return { ok: false, error: "action" };
  const user = whoIs(req.idToken);
  if (!user) return { ok: false, error: "signin" };
  if (req.action === "off") { remove(r => r.uid === user.uid); return { ok: true, on: false }; }
  if (req.action === "status") return { ok: true, on: rows().some(r => r.uid === user.uid) };
  if (!user.verified) return { ok: false, error: "verify" };
  const lang = req.lang === "mn" ? "mn" : "en";
  locked(() => {
    const sheet = list(), old = rows(sheet).find(r => r.uid === user.uid);
    if (old) sheet.getRange(old.row, 2, 1, 2).setValues([[user.email, lang]]);
    else sheet.getRange(sheet.getLastRow() + 1, 1, 1, COLS.length).setValues([[user.uid, user.email, lang, newCode(), day(new Date()), ""]]);
  });
  return { ok: true, on: true };
}
// Asks Firebase who the sign-in token belongs to. The address comes from Firebase, never from the request.
function whoIs(idToken){
  if (typeof idToken !== "string" || idToken.length > 5000) return null;
  const res = UrlFetchApp.fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_KEY,
    { method: "post", contentType: "application/json", payload: JSON.stringify({ idToken }), muteHttpExceptions: true });
  const code = res.getResponseCode();
  if (code === 400) return null;
  if (code !== 200) throw new Error("Firebase answered " + code);
  const u = (JSON.parse(res.getContentText()).users || [])[0];
  return u && u.email && !u.disabled ? { uid: u.localId, email: u.email, verified: !!u.emailVerified } : null;
}
function remove(match){
  locked(() => { const s = list(); rows(s).filter(match).reverse().forEach(r => s.deleteRow(r.row)); });
}
function locked(fn){
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try { fn(); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
}
const newCode = () => (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");

/* ---------- weekly sending (runs once a day) ---------- */
function sendDue(){
  if (props().getProperty("MODE") !== "on") return;
  const start = Date.now(), today = day(new Date());
  const wk = WEEKS.filter(w => w.d <= today).pop();
  if (!wk || daysBetween(wk.d, today) > (wk.last ? 0 : CATCH_UP_DAYS)) return;
  let room = MailApp.getRemainingDailyQuota() - KEEP_FREE, failed = 0;
  for (const r of rows().filter(r => r.last !== wk.d && r.joined <= wk.d)) {
    if (room <= 0 || failed >= 3 || Date.now() - start > 270000) break; // the rest go out tomorrow
    // Look the student up again: rows move when someone else stops their emails while this is running.
    locked(() => {
      const sheet = list(), now = rows(sheet).find(x => x.uid === r.uid);
      if (!now || now.last === wk.d) return;
      try { send(now.email, now.lang, wk, now.code); room--; failed = 0; sheet.getRange(now.row, 6).setValue(wk.d); }
      catch (err) { failed++; console.error("One email failed: " + err.message); }
    });
  }
}
function send(to, lang, wk, code){
  const m = compose(lang, wk, code, daysBetween(day(new Date()), EXAM_DAY));
  MailApp.sendEmail({ to, subject: m.subject, body: m.text, htmlBody: m.html, name: "Professor Calc" });
}
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function compose(lang, wk, code, left){
  const T = TEXT[lang] || TEXT.en, L = o => o[lang] || o.en, home = SITE;
  const page = u => SITE + (lang === "mn" ? "mn/" : "") + u, stop = `${SITE}unsubscribe.html?lang=${lang}#${code}`;
  const link = (href, label) => `<a href="${href}" style="color:#16233A;font-weight:bold">${esc(label)}</a>`;
  const button = (href, label) => `<p style="margin:22px 0"><a href="${href}" style="display:inline-block;background:#16233A;color:#E9D3A0;padding:12px 20px;border-radius:4px;font-weight:bold;text-decoration:none">${esc(label)}</a></p>`;
  const top = wk.last ? T.leftLast : T.left.replace("{n}", left);
  let subject, inner, text;
  if (wk.last) {
    subject = T.subjectLast;
    inner = `<p style="margin:0">${esc(T.last)}</p>` + button(home + "#formulas", T.formulas);
    text = [T.last, `${T.formulas}: ${home}#formulas`];
  } else {
    subject = T.subject.replace("{n}", left).replace("{t}", L(wk.t));
    inner = `<p style="margin:0;color:#5E574A;font-size:14px">${esc(T.week)}</p>
<h1 style="margin:2px 0 12px;font:bold 25px/1.25 Georgia,serif">${esc(L(wk.t))}</h1>
<p style="margin:0 0 14px">${esc(L(wk.i))}</p>
<p style="margin:0"><b style="color:#9C2F2F">${esc(T.watch)}</b> ${esc(L(wk.w))}</p>
${button(page(wk.u), T.lesson)}`
      + (wk.bc ? `<p style="margin:0 0 14px">${esc(T.bc)} ${link(page(wk.bc.u), L(wk.bc.t))}</p>` : "")
      + `<p style="margin:0">${link(home, T.plan)}</p>`;
    text = [T.week + ": " + L(wk.t), L(wk.i), T.watch + " " + L(wk.w), `${T.lesson}: ${page(wk.u)}`]
      .concat(wk.bc ? [`${T.bc} ${L(wk.bc.t)}: ${page(wk.bc.u)}`] : [], [`${T.plan}: ${home}`]);
  }
  const html = `<div lang="${lang}" style="background:#EDE6D6;padding:20px 12px"><div style="max-width:540px;margin:0 auto;background:#F7F1E3;color:#1C2433;font:16px/1.6 Arial,sans-serif;border-radius:6px;overflow:hidden">
<div style="background:#16233A;padding:18px 26px"><div style="color:#E9D3A0;font:bold 21px Georgia,serif">Professor Calc</div><div style="color:#EDE6D6;font-size:15px">${esc(top)}</div></div>
<div style="padding:24px 26px">${inner}</div>
<div style="padding:16px 26px;border-top:1px solid #D8CBAE;color:#5E574A;font-size:13px">${esc(T.why)} <a href="${stop}" style="color:#5E574A">${esc(T.stop)}</a></div>
</div></div>`;
  return { subject, html, text: [top, ...text, "—", T.why, `${T.stop}: ${stop}`].join("\n\n") };
}
