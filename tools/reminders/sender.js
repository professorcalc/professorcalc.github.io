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
const WEEKS = [/*WEEKS*/];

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
