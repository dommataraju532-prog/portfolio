/**
 * Google Apps Script — receives Raju Dommata portfolio contact-form
 * submissions and appends each one as a new row in the Google Sheet.
 *
 * Columns written: Timestamp | Name | Email | Phone | Message
 *
 * ============================ SETUP / UPDATE ============================
 * 1. Open the sheet ▸ Extensions ▸ Apps Script.
 * 2. Replace ALL existing code with this file, then Save.
 * 3. IMPORTANT after a code change: Deploy ▸ Manage deployments ▸ (pencil/edit)
 *    ▸ Version: "New version" ▸ Deploy. The /exec URL stays the same.
 * 4. (One time only, if you've never deployed: Deploy ▸ New deployment ▸
 *    Web app ▸ Execute as: Me ▸ Who has access: Anyone ▸ Deploy ▸ authorize.)
 *
 * NOTE: This version writes a new "Phone" column. If your sheet still has the
 * old 4-column header from earlier, just delete the existing rows in the
 * Contacts tab — the script rewrites the correct 5-column header automatically
 * on the next submission.
 * =========================================================================
 */

var SHEET_ID = '11nRtAZP5Ci0VDowygVel8Aqx-7KDiUBgrnRjQ8PwP7M';
var SHEET_NAME = 'Contacts'; // tab to write to; created automatically if missing
var HEADERS = ['Timestamp', 'Name', 'Email', 'Phone', 'Message'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);

    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    ensureHeader_(sheet);

    var p = (e && e.parameter) ? e.parameter : {};

    // Honeypot: ignore obvious bot submissions.
    if (p.company) {
      return json({ result: 'ignored' });
    }

    sheet.appendRow([
      new Date(),
      p.name || '',
      p.email || '',
      p.phone || '',
      p.message || ''
    ]);

    return json({ result: 'success' });
  } catch (err) {
    return json({ result: 'error', message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Writes the header row when the sheet is empty, or fixes it if it doesn't match.
function ensureHeader_(sheet) {
  var needs = sheet.getLastRow() === 0;
  if (!needs) {
    var existing = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
    if (existing.join('') !== HEADERS.join('')) needs = true;
  }
  if (needs) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  }
}

// Visiting the /exec URL in a browser hits this — handy to confirm it is live.
function doGet() {
  return json({ status: 'ok', message: 'Contact endpoint is live. Submit via POST.' });
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
