/* THE DOLLAR BILL BAR · where every Heart Dollar is kept (Kathi's "Dollar Bill Bar" Google Sheet).

   HOW IT WORKS (the bones)
   - This script sits behind the Sheet and has two doors, like the Word Jar's:
       doGet   the way OUT: the site asks "which Heart Dollars are up?" and gets every row not ticked Hide
       doPost  the way IN: a visitor staples a Heart Dollar; it becomes a new row, and gets the next serial number
   - The Sheet's "Hearts" tab has five columns:  Serial | Date | Note | Name | Hide
     The tab makes itself the first time the script runs.
   - TO TAKE ONE DOWN: tick its Hide box. It disappears from the ceiling and the ledger the next time anyone opens the
     Dollar Bill Bar. (Untick it to put it back. Deleting the row works too, but Hide keeps a record.)
   - Its address is not a key or a password. The website has to show it (a browser needs to know where to send a bill),
     so anyone who reads the site's code can see it, just like the Word Jar's. That's fine: the address can only do
     those two things. It can't read the rest of the Sheet, change or delete a row, or touch your Google account.
   - FLOOD GUARD: because the address is public, someone could try to send bills straight to it, skipping the page.
     So the script also takes at most HOURLY_MAX new bills an hour (all visitors together) and refuses a note that's
     identical to one of the last 30. Real visitors never notice; a spam script hits the wall.
*/
const TAB = "Hearts";
const MAX_NOTE = 80, MAX_NAME = 24;
const HOURLY_MAX = 40;        // new Heart Dollars per hour, everyone together (raise it if the bar gets busy)
const SAME_NOTE_WINDOW = 30;  // a note identical to one of the last 30 is refused
const LINKS = /https?:|www\.|\.(com|net|org|io|co|me|ly|gg|app|xyz|link)\b|@\w/i;   // no links or @handles on a Heart Dollar

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TAB);
  if (!sh) {
    sh = ss.insertSheet(TAB);
    sh.appendRow(["Serial", "Date", "Note", "Name", "Hide"]);
    sh.setFrozenRows(1);
    sh.getRange("A1:E1").setFontWeight("bold");
    sh.setColumnWidth(3, 420);
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// a note that starts with = + - or @ would turn into a spreadsheet formula; a leading apostrophe keeps it plain words
function plain_(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

/* THE WAY OUT: every Heart Dollar that isn't hidden */
function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);   // (row 1 is the headings)
  const hearts = rows
    .filter(r => r[0] && r[4] !== true)
    .map(r => ({ serial: Number(r[0]), at: new Date(r[1]).getTime(), note: String(r[2]), name: String(r[3] || "") }));
  return json_({ ok: true, hearts: hearts });
}

/* THE WAY IN: a new Heart Dollar */
function doPost(e) {
  let d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false }); }
  if (d.website) return json_({ ok: true });                   // the bot trap: a person never fills that box
  const note = String(d.note || "").replace(/\s+/g, " ").trim().slice(0, MAX_NOTE);
  const name = String(d.name || "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME);
  if (!note || LINKS.test(note + " " + name)) return json_({ ok: false });

  const lock = LockService.getScriptLock();                    // two visitors stapling at once still get different serials
  lock.waitLock(10000);
  try {
    // the flood guard: how many bills this hour so far (kept for a little over an hour, then forgotten)
    const cache = CacheService.getScriptCache(), hour = "hearts-" + Math.floor(Date.now() / 3600000);
    const thisHour = Number(cache.get(hour) || 0);
    if (thisHour >= HOURLY_MAX) return json_({ ok: false, busy: true });
    const sh = sheet_();
    const last = sh.getLastRow();
    const rows = last > 1 ? sh.getRange(2, 1, last - 1, 3).getValues() : [];
    const recent = rows.slice(-SAME_NOTE_WINDOW).map(r => String(r[2]).replace(/^'/, "").toLowerCase());
    if (recent.indexOf(note.toLowerCase()) !== -1) return json_({ ok: false, repeat: true });
    const serial = Math.max(0, ...rows.map(r => Number(r[0]) || 0)) + 1;
    const at = new Date();
    sh.appendRow([serial, at, plain_(note), plain_(name), false]);
    sh.getRange(sh.getLastRow(), 5).insertCheckboxes();
    cache.put(hour, String(thisHour + 1), 3700);
    return json_({ ok: true, serial: serial, at: at.getTime() });
  } finally {
    lock.releaseLock();
  }
}
