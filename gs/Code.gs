// ── FolioTree — Google Apps Script Backend ───────────────────────────────────
// Spreadsheet: https://docs.google.com/spreadsheets/d/1PzG7BOV6OKUvxi-UeYcuSG7ECRozrElzd4xRro9RZ0s
// Sheets: "PersonalDetails", "SocialAccounts", "Projects", "Slugs"

var SPREADSHEET_ID = '1PzG7BOV6OKUvxi-UeYcuSG7ECRozrElzd4xRro9RZ0s';
// SENDER_NAME and sendWelcomeEmail() live in WelcomeEmail.gs (same project)

// ── GET ───────────────────────────────────────────────────────────────────────
// Supports plain JSON and JSONP (?callback=fnName) for file:// compatibility
// Write actions arrive via ?payload=<JSON> to avoid POST CORS/redirect issues
function doGet(e) {
  var callback = e.parameter.callback || null;
  var result;

  if (e.parameter.payload) {
    var data = JSON.parse(decodeURIComponent(e.parameter.payload));
    if      (data.action === 'savePortfolio')   result = savePortfolio(data);
    else if (data.action === 'updatePortfolio') result = updatePortfolio(data);
    else if (data.action === 'login')           result = loginUser(data);
    else result = { success: false, message: 'Unknown action' };
  } else {
    var action = e.parameter.action;
    if      (action === 'checkSlug')    result = { available: isSlugAvailable(e.parameter.slug) };
    else if (action === 'getPortfolio') result = getPortfolio(e.parameter.slug);
    else result = { error: 'Unknown action' };
  }

  if (callback) {
    return ContentService
      .createTextOutput(callback + '(' + JSON.stringify(result) + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return jsonResponse(result);
}

// ── POST (fallback) ───────────────────────────────────────────────────────────
function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  if      (data.action === 'savePortfolio')   return jsonResponse(savePortfolio(data));
  else if (data.action === 'updatePortfolio') return jsonResponse(updatePortfolio(data));
  else if (data.action === 'login')           return jsonResponse(loginUser(data));
  return jsonResponse({ success: false, message: 'Unknown action' });
}

// ── SAVE PORTFOLIO ────────────────────────────────────────────────────────────
function savePortfolio(d) {
  var slug = (d.slug || '').toLowerCase().trim();
  if (!slug || !/^[a-z0-9-]{3,40}$/.test(slug)) return { success: false, message: 'Invalid slug.' };

  var ss        = SpreadsheetApp.openById(SPREADSHEET_ID);
  var slugSheet = getOrCreateSheet(ss, 'Slugs', ['slug', 'created_at']);

  if (!isSlugAvailableInSheet(slugSheet, slug)) return { success: false, message: 'This link is already taken. Please choose another.' };

  var now      = new Date().toISOString();
  var folioUrl = d.baseUrl + 'folio.html?u=' + slug;
  var password = slug + '@123';

  var pdSheet = getOrCreateSheet(ss, 'PersonalDetails', ['slug','name','passion','profession','email','phone1','phone2','bio','folio_url','created_at']);
  pdSheet.appendRow([slug, d.name||'', d.passion||'', d.profession||'', d.email||'', d.phone1||'', d.phone2||'', d.bio||'', folioUrl, now]);

  var saSheet = getOrCreateSheet(ss, 'SocialAccounts', ['slug','platform','url']);
  (d.socials || []).forEach(function(s) { saSheet.appendRow([slug, s.platform||'', s.url||'']); });

  var prSheet = getOrCreateSheet(ss, 'Projects', ['slug','title','description','link','embed']);
  (d.projects || []).forEach(function(p) { prSheet.appendRow([slug, p.title||'', p.desc||'', p.link||'', p.embed||'']); });

  slugSheet.appendRow([slug, now]);

  if (d.email) sendWelcomeEmail(d.email, d.name, slug, folioUrl, password);

  return { success: true, slug: slug, folioUrl: folioUrl };
}

// ── UPDATE PORTFOLIO ──────────────────────────────────────────────────────────
function updatePortfolio(d) {
  var slug = (d.slug || '').toLowerCase().trim();
  if (d.password !== slug + '@123') return { success: false, message: 'Unauthorized.' };

  var ss      = SpreadsheetApp.openById(SPREADSHEET_ID);
  var pdSheet = ss.getSheetByName('PersonalDetails');
  if (!pdSheet) return { success: false, message: 'Sheet not found.' };

  var pdData = pdSheet.getDataRange().getValues();
  var rowIdx = -1;
  for (var i = 1; i < pdData.length; i++) {
    if (pdData[i][0] === slug) { rowIdx = i + 1; break; }
  }
  if (rowIdx === -1) return { success: false, message: 'Folio not found.' };

  var folioUrl = pdData[rowIdx - 1][8];
  pdSheet.getRange(rowIdx, 1, 1, 10).setValues([[
    slug, d.name||'', d.passion||'', d.profession||'', d.email||'',
    d.phone1||'', d.phone2||'', d.bio||'', folioUrl, pdData[rowIdx-1][9]
  ]]);

  var saSheet = ss.getSheetByName('SocialAccounts');
  if (saSheet) {
    deleteRowsBySlug(saSheet, slug);
    (d.socials || []).forEach(function(s) { saSheet.appendRow([slug, s.platform||'', s.url||'']); });
  }

  var prSheet = ss.getSheetByName('Projects');
  if (prSheet) {
    deleteRowsBySlug(prSheet, slug);
    (d.projects || []).forEach(function(p) { prSheet.appendRow([slug, p.title||'', p.desc||'', p.link||'', p.embed||'']); });
  }

  return { success: true, slug: slug };
}

// ── LOGIN ─────────────────────────────────────────────────────────────────────
function loginUser(d) {
  var slug     = (d.slug || '').toLowerCase().trim();
  var password = d.password || '';
  if (!slug || !password) return { success: false, message: 'Slug and password required.' };
  if (password !== slug + '@123') return { success: false, message: 'Invalid username or password.' };

  var ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName('Slugs');
  if (!sheet || isSlugAvailableInSheet(sheet, slug)) return { success: false, message: 'Folio not found.' };

  var portfolio = getPortfolio(slug);
  return { success: true, slug: slug, name: portfolio.name || slug, folioUrl: portfolio.folio_url || '' };
}

// ── GET PORTFOLIO ─────────────────────────────────────────────────────────────
function getPortfolio(slug) {
  if (!slug) return { error: 'No slug provided' };
  slug = slug.toLowerCase().trim();

  var ss      = SpreadsheetApp.openById(SPREADSHEET_ID);
  var pdSheet = ss.getSheetByName('PersonalDetails');
  if (!pdSheet) return { error: 'Not found' };

  var pdData  = pdSheet.getDataRange().getValues();
  var headers = pdData[0];
  var row     = null;
  for (var i = 1; i < pdData.length; i++) {
    if (pdData[i][0] === slug) { row = pdData[i]; break; }
  }
  if (!row) return { error: 'Folio not found' };

  var portfolio = {};
  headers.forEach(function(h, idx) { portfolio[h] = row[idx]; });

  var saSheet = ss.getSheetByName('SocialAccounts');
  portfolio.socials = [];
  if (saSheet) {
    var saData = saSheet.getDataRange().getValues();
    for (var j = 1; j < saData.length; j++) {
      if (saData[j][0] === slug) portfolio.socials.push({ platform: saData[j][1], url: saData[j][2] });
    }
  }

  var prSheet = ss.getSheetByName('Projects');
  portfolio.projects = [];
  if (prSheet) {
    var prData = prSheet.getDataRange().getValues();
    for (var k = 1; k < prData.length; k++) {
      if (prData[k][0] === slug) portfolio.projects.push({ title: prData[k][1], desc: prData[k][2], link: prData[k][3], embed: prData[k][4] });
    }
  }

  return portfolio;
}

// ── HELPERS ───────────────────────────────────────────────────────────────────
function isSlugAvailable(slug) {
  if (!slug) return false;
  var ss    = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName('Slugs');
  if (!sheet) return true;
  return isSlugAvailableInSheet(sheet, slug.toLowerCase().trim());
}

function isSlugAvailableInSheet(sheet, slug) {
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === slug) return false;
  }
  return true;
}

function deleteRowsBySlug(sheet, slug) {
  var data = sheet.getDataRange().getValues();
  for (var i = data.length - 1; i >= 1; i--) {
    if (data[i][0] === slug) sheet.deleteRow(i + 1);
  }
}

function getOrCreateSheet(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
