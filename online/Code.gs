/**
 * Online replacement for shared/server.py: hands out participant numbers and saves
 * each participant's CSV into Google Drive (folder "TAIM results/<mode>/").
 *
 * Setup (once, see GUIDE.md "Running online"):
 *   script.google.com -> New project -> paste this file -> Deploy -> New deployment
 *   -> type "Web app", Execute as "Me", Who has access "Anyone" -> copy the /exec URL
 *   into ONLINE_BACKEND in shared/common.js.
 *
 *
 *   GET  ?action=next&mode=real&condition=mixed   -> next participant number (e.g. "3")
 *   POST ?action=save&mode=real&name=P03_mixed.csv  (body = CSV) -> "real/P03_mixed.csv"
 *   POST ?action=save&mode=real&name=P03_mixed_nasa_tlx.csv  (NASA-TLX answers)
 */
const ROOT_FOLDER = "TAIM results";
const MODES = ["test", "pilot", "real"];

function folderFor(mode) {
  const roots = DriveApp.getFoldersByName(ROOT_FOLDER);
  const root = roots.hasNext() ? roots.next() : DriveApp.createFolder(ROOT_FOLDER);
  const subs = root.getFoldersByName(mode);
  return subs.hasNext() ? subs.next() : root.createFolder(mode);
}

function text(s) {
  return ContentService.createTextOutput(String(s)).setMimeType(ContentService.MimeType.TEXT);
}

// Participant numbers are reserved at Start (not counted from saved files), so people
// taking part at the same time never get the same number / Latin-square row.
// An abandoned session uses up its number.
function doGet(e) {
  const p = e.parameter;
  if (p.action !== "next" || MODES.indexOf(p.mode) < 0 || !/^[a-z]+$/.test(p.condition || "")) {
    return text("error: bad mode or condition");
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const props = PropertiesService.getScriptProperties();
    const key = "next_" + p.mode + "_" + p.condition;
    const n = Number(props.getProperty(key) || "1");
    props.setProperty(key, String(n + 1));
    return text(n);
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  const p = e.parameter;
  if (p.action !== "save" || MODES.indexOf(p.mode) < 0 || !/^P\d+_[a-z_]+\.csv$/.test(p.name || "")) {
    return text("error: bad file name or mode");
  }
  const body = e.postData ? e.postData.contents : "";
  if (!body || body.length > 200000) return text("error: empty or too large");

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const folder = folderFor(p.mode);
    // never overwrite: P01_mixed.csv -> P01_mixed_1.csv, _2, ...
    let name = p.name, n = 1;
    while (folder.getFilesByName(name).hasNext()) {
      name = p.name.replace(".csv", "_" + n + ".csv");
      n++;
    }
    folder.createFile(name, body, MimeType.CSV);
    return text(p.mode + "/" + name);
  } finally {
    lock.releaseLock();
  }
}

// Run this from the editor to start numbering from P01 again (e.g. after the pilot).
function resetNumbers() {
  PropertiesService.getScriptProperties().deleteAllProperties();
}
