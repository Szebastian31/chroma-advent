/* Chroma Advent · Colour of 2027 vote counter.
   Lives in a Google Sheet (Extensions › Apps Script) and is published as a web app.
   Every vote is a row in the "Votes" tab. Nobody sees the counts except you, on admin.html.

   1. Change ADMIN_KEY below to your own secret word (letters and numbers, no spaces).
   2. Deploy › New deployment › Web app · Execute as: Me · Who has access: Anyone.
   3. Copy the web app URL into SITE.poll in doors.js. */

const ADMIN_KEY = "change-me";

// Gliwice is UTC+1 in December, so 10:30 there is 09:30Z
const ROUNDS = {
  r1: { opens: "2026-12-15T09:30:00Z", closes: "2026-12-17T21:00:00Z", picks: 2 },   // Tue 15, 10:30 → Thu 17, 22:00
  r2: { opens: "2026-12-18T09:30:00Z", closes: "2026-12-20T21:00:00Z", picks: 1 },   // Fri 18, 10:30 → Sun 20, 22:00
  r3: { opens: "2026-12-21T09:30:00Z", closes: "2026-12-22T09:30:00Z", picks: 1 }    // Mon 21, 10:30 → 24 hours
};
const R1 = ["lum","web","cel","sag","gro","dee","ros","art","mar","cot","chi","lav"];
const HEAD = ["Time","Round","Voter","Picks","Wildcard","Wildcard hex","Handle","Test"];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName("Votes");
  if (!sh) { sh = ss.insertSheet("Votes"); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}
function state_() {
  try { return JSON.parse(PropertiesService.getScriptProperties().getProperty("state") || "{}"); } catch (e) { return {}; }
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
// a sheet cell that starts with = + - @ would run as a formula
function txt_(s, n) { return String(s || "").replace(/[\u0000-\u001f]/g, " ").replace(/^'+/, "").trim().slice(0, n); }
function clean_(s, n) { s = txt_(s, n); return /^[=+\-@]/.test(s) ? "'" + s : s; }
function field_(r, st) { return r === "r1" ? R1 : (st[r] || null); }

function rows_() {
  const sh = sheet_(), n = sh.getLastRow();
  return n < 2 ? [] : sh.getRange(2, 1, n - 1, HEAD.length).getValues();
}

function doGet(e) {
  const p = (e && e.parameter) || {}, st = state_();
  if (p.a === "admin") {
    if (p.k !== ADMIN_KEY) return out_({ ok: false, err: "key" });
    const res = { r1: {}, r2: {}, r3: {} }, voters = { r1: 0, r2: 0, r3: 0 }, sugg = [], test = { r1: 0, r2: 0, r3: 0 };
    rows_().forEach(function (row) {
      const r = row[1]; if (!res[r]) return;
      if (row[7]) { test[r]++; return; }
      voters[r]++;
      String(row[3]).split(",").forEach(function (id) { if (id) res[r][id] = (res[r][id] || 0) + 1; });
      if (row[4]) sugg.push({ t: new Date(row[0]).getTime(), name: String(row[4]).replace(/^'/, ""), hex: row[5], by: String(row[6]).replace(/^'/, "") });
    });
    return out_({ ok: true, now: Date.now(), rounds: ROUNDS, state: st, counts: res, voters: voters, test: test, suggestions: sugg });
  }
  // public: when each round runs and who is on the ballot, never the counts
  const rounds = {};
  Object.keys(ROUNDS).forEach(function (r) {
    rounds[r] = { opens: Date.parse(ROUNDS[r].opens), closes: Date.parse(ROUNDS[r].closes), picks: ROUNDS[r].picks, field: field_(r, st) };
  });
  return out_({ ok: true, now: Date.now(), rounds: rounds, wild: st.wild || null, test: !!st.test });
}

function doPost(e) {
  let b; try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, err: "bad" }); }
  const st = state_();

  if (b.a === "set") {
    if (b.k !== ADMIN_KEY) return out_({ ok: false, err: "key" });
    ["r2", "r3"].forEach(function (r) { if (Array.isArray(b[r])) st[r] = b[r].map(String).slice(0, 12); });
    if (b.wild === null) delete st.wild;
    else if (b.wild) st.wild = { name: txt_(b.wild.name, 40), hex: /^#[0-9a-f]{6}$/i.test(b.wild.hex) ? b.wild.hex : "#D9A441", by: txt_(b.wild.by, 40) };   // kept in script settings, not the sheet
    if (typeof b.test === "boolean") st.test = b.test;
    PropertiesService.getScriptProperties().setProperty("state", JSON.stringify(st));
    if (b.clearTest) {
      const sh = sheet_(), rows = rows_();
      for (let i = rows.length - 1; i >= 0; i--) if (rows[i][7]) sh.deleteRow(i + 2);
    }
    return out_({ ok: true, state: st });
  }

  if (b.a !== "vote") return out_({ ok: false, err: "bad" });
  const r = b.r, R = ROUNDS[r], v = String(b.v || ""), test = !!b.test;
  if (!R || !/^[a-z0-9-]{8,64}$/i.test(v)) return out_({ ok: false, err: "bad" });
  if (test && !st.test) return out_({ ok: false, err: "notest" });
  const now = Date.now();
  if (!test && now < Date.parse(R.opens)) return out_({ ok: false, err: "notyet" });
  if (!test && now >= Date.parse(R.closes)) return out_({ ok: false, err: "closed" });
  const f = field_(r, st); if (!f) return out_({ ok: false, err: "notyet" });
  const picks = Array.isArray(b.picks) ? b.picks.map(String) : [];
  const uniq = picks.filter(function (x, i) { return picks.indexOf(x) === i && f.indexOf(x) >= 0; });
  if (uniq.length !== picks.length || picks.length !== R.picks) return out_({ ok: false, err: "bad" });
  const w = r === "r1" && b.wild && String(b.wild.name || "").trim() ? b.wild : null;

  const lock = LockService.getScriptLock(); lock.waitLock(15000);
  try {
    const sh = sheet_();
    const dup = rows_().some(function (row) { return row[1] === r && row[2] === v && !!row[7] === test; });
    if (dup) return out_({ ok: false, err: "voted" });
    sh.appendRow([new Date(), r, v, picks.join(","),
      w ? clean_(w.name, 40) : "", w && /^#[0-9a-f]{6}$/i.test(w.hex) ? w.hex : "", w ? clean_(String(w.handle || "").replace(/^@*/, "@").replace(/^@$/, ""), 40) : "",
      test ? 1 : ""]);
  } finally { lock.releaseLock(); }
  return out_({ ok: true });
}
