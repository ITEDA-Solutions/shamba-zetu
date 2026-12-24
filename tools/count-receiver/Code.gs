// Shamba Zetu user count receiver: a Google Apps Script bound to a Google Sheet.
// It adds one row per message: time received, event (install or active), app version, ISO week.
// Apps Script does not give the script the sender's IP address, and the app sends no id.
// Setup steps are in docs/counting.md.

const SHEET_NAME = 'counts';

function doPost(e) {
  let data = {};
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return done();
  }
  const event = data.e === 'install' || data.e === 'active' ? data.e : null;
  if (!event) return done();
  const version = String(data.v || '').slice(0, 20);
  const week = /^\d{4}-W\d{2}$/.test(String(data.w)) ? data.w : '';
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    sheet().appendRow([new Date(), event, version, week]);
  } finally {
    lock.releaseLock();
  }
  return done();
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
