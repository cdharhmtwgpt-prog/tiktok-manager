/**
 * Backend Google Apps Script cho TikTok Manager.
 *
 * Cài đặt:
 * 1. Mở Google Sheet → Extensions → Apps Script → dán toàn bộ file này.
 * 2. Chạy hàm getSheet 1 lần để cấp quyền (tự tạo tab "Posts" và dòng tiêu đề).
 * 3. Deploy → New deployment → Web app
 *      Execute as: Me | Who has access: Anyone → Deploy.
 * 4. Copy URL /exec → dán vào ô "Kết nối Google Sheet" trong app.
 * Mỗi lần sửa code: Deploy → Manage deployments → Edit → Version: New version.
 */

const SHEET_NAME = 'Posts';
const HEADERS = ['id', 'pillar', 'date', 'time', 'title', 'hook', 'caption', 'cta', 'hashtags', 'slideUrl', 'status',
  'tiktokUrl', 'views', 'likes', 'comments', 'shares', 'saves'];

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  } else {
    // Sheet tạo từ bản cũ: bổ sung tên cột mới vào dòng tiêu đề (cột cũ giữ nguyên thứ tự)
    const cur = sh.getRange(1, 1, 1, HEADERS.length).getValues()[0];
    if (cur.join() !== HEADERS.join()) sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  }
  // Để dạng text: tránh Sheet tự đổi "2026-11-09" thành ngày, "19:30" thành giờ, "=..." thành công thức
  sh.getRange(1, 1, sh.getMaxRows(), HEADERS.length).setNumberFormat('@');
  return sh;
}

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'getAll';
  if (action === 'getAll') return json(readAll());
  return json({ error: 'Unknown action: ' + action });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.action === 'upsert') { upsertMany([body.data]); return json({ ok: true }); }
    if (body.action === 'bulkUpsert') { upsertMany(body.data || []); return json({ ok: true, count: (body.data || []).length }); }
    if (body.action === 'delete') { deleteById(body.id); return json({ ok: true }); }
    return json({ error: 'Unknown action: ' + body.action });
  } catch (err) {
    return json({ error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function readAll() {
  const sh = getSheet();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const rows = sh.getRange(2, 1, last - 1, HEADERS.length).getValues();
  const tz = Session.getScriptTimeZone();
  return rows
    .filter(r => r[0] !== '')
    .map(r => {
      const o = {};
      HEADERS.forEach((h, i) => {
        let v = r[i];
        if (v instanceof Date) v = Utilities.formatDate(v, tz, h === 'time' ? 'HH:mm' : 'yyyy-MM-dd');
        o[h] = v === null ? '' : String(v);
      });
      return o;
    });
}

function upsertMany(posts) {
  if (!posts.length) return;
  const sh = getSheet();
  const last = sh.getLastRow();
  const ids = last >= 2 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0])) : [];
  const existing = ids.length;
  const appendRows = [];
  posts.forEach(p => {
    const row = HEADERS.map(h => (p[h] == null ? '' : String(p[h])));
    const idx = ids.indexOf(String(p.id));
    if (idx < 0) { appendRows.push(row); ids.push(String(p.id)); }
    else if (idx >= existing) appendRows[idx - existing] = row; // trùng id trong cùng 1 lần gửi
    else sh.getRange(idx + 2, 1, 1, HEADERS.length).setValues([row]);
  });
  if (appendRows.length) {
    sh.getRange(sh.getLastRow() + 1, 1, appendRows.length, HEADERS.length).setNumberFormat('@').setValues(appendRows);
  }
}

function deleteById(id) {
  const sh = getSheet();
  const last = sh.getLastRow();
  if (last < 2) return;
  const ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) === String(id)) sh.deleteRow(i + 2);
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
