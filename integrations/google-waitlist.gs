// Добавьте в Apps Script, открытый из вашей Google Таблицы.
function setupBless() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) throw new Error('Откройте скрипт через Расширения → Apps Script в таблице.');
  PropertiesService.getScriptProperties().setProperty('BLESS_SHEET_ID', spreadsheet.getId());
  var sheet = spreadsheet.getSheetByName('Заявки BLESS') || spreadsheet.insertSheet('Заявки BLESS');
  if (sheet.getLastRow() === 0) sheet.appendRow(['Дата', 'Email', 'Согласие', 'Версия согласия', 'ID заявки']);
  sheet.setFrozenRows(1);
}
function doGet() {
  return blessJSON_({service:'BLESS waitlist', ready:!!PropertiesService.getScriptProperties().getProperty('BLESS_SHEET_ID')});
}
function doPost(event) {
  var params = (event && event.parameter) || {};
  var email = String(params.email || '').trim();
  var id = String(params.request_id || '');
  var lock = LockService.getScriptLock();
  try {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254 || params.consent !== 'yes' || !/^[a-zA-Z0-9-]{20,64}$/.test(id)) throw new Error('Invalid request');
    var spreadsheetId = PropertiesService.getScriptProperties().getProperty('BLESS_SHEET_ID');
    if (!spreadsheetId) throw new Error('Run setupBless first');
    lock.waitLock(15000);
    var sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName('Заявки BLESS');
    var rows = sheet.getLastRow();
    var duplicate = rows > 1 && sheet.getRange(2,5,rows-1,1).createTextFinder(id).matchEntireCell(true).findNext();
    if (!duplicate) {
      sheet.appendRow([new Date(), "'" + email, 'Да', '2026-12-22', id]);
      SpreadsheetApp.flush();
    }
    return blessJSON_({success:true, request_id:id});
  } catch (_) { return blessJSON_({success:false, request_id:id}); }
  finally { if (lock.hasLock()) lock.releaseLock(); }
}
function blessJSON_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
