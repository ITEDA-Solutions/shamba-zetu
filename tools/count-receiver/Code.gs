/** @OnlyCurrentDoc */
// Limits this script to the one Sheet it is attached to (scope: spreadsheets.currentonly).
// Keep this line: without it Google asks for access to every spreadsheet in the account.

// Shamba Zetu user count receiver: a Google Apps Script bound to a Google Sheet.
// It adds one row per message: time received, event (install or active), app version, ISO week.
// Apps Script does not give the script the sender's IP address, and the app sends no id.
// Setup steps are in docs/counting.md.

const SHEET_NAME = 'counts';
const DAILY_CAP = 2000; // stops a flood of fake messages from filling the Sheet

function doPost(e) {
  let data = {};
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return done();
  }
  // Only known values are written, so nothing a sender types can become a formula in the Sheet.
  const event = data.e === 'install' || data.e === 'active' ? data.e : null;
  if (!event) return done();
  const version = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(String(data.v)) ? String(data.v) : '';
  const week = /^\d{4}-W\d{2}$/.test(String(data.w)) ? String(data.w) : '';
  if (!underDailyCap()) return done();
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return done();
  try {
    sheet().appendRow([new Date(), event, version, week]);
  } finally {
    lock.releaseLock();
  }
  return done();
}

function underDailyCap() {
  const cache = CacheService.getScriptCache();
  const key = 'n-' + new Date().toISOString().slice(0, 10);
  const n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), 21600);
  return n <= DAILY_CAP;
}

function sheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (s.getLastRow() === 0) s.appendRow(['received', 'event', 'version', 'week']);
  return s;
}

function done() {
  return ContentService.createTextOutput('ok');
}
