// ── FolioTree — Google Apps Script Backend ───────────────────────────────────
// Spreadsheet: https://docs.google.com/spreadsheets/d/1PzG7BOV6OKUvxi-UeYcuSG7ECRozrElzd4xRro9RZ0s
// Sheets used: "PersonalDetails", "SocialAccounts", "Projects", "Slugs"

var SPREADSHEET_ID = '1PzG7BOV6OKUvxi-UeYcuSG7ECRozrElzd4xRro9RZ0s';

// ── GET ───────────────────────────────────────────────────────────────────────
function doGet(e) {
  var action = e.parameter.action;

  if (action === 'checkSlug') {
    return jsonResponse({ available: isSlugAvailable(e.parameter.slug) });
  }

  if (action === 'getPortfolio') {
    return jsonResponse(getPortfolio(e.parameter.slug));
  }

  return jsonResponse({ error: 'Unknown action' });
}

// ── POST ──────────────────────────────────────────────────────────────────────
function doPost(e) {
  var data = JSON.parse(e.postData.contents);

  if (data.action === 'savePortfolio') {
    var result = savePortfolio(data);
    return jsonResponse(result);
  }

  return jsonResponse({ success: false, message: 'Unknown action' });
}

// ── SAVE PORTFOLIO ────────────────────────────────────────────────────────────
function savePortfolio(d) {
  var slug = (d.slug || '').toLowerCase().trim();
  if (!slug || !/^[a-z0-9-]{3,40}$/.test(slug)) {
    return { success: false, message: 'Invalid slug.' };
  }

  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var slugSheet = getOrCreateSheet(ss, 'Slugs', ['slug', 'created_at']);

  // Check slug uniqueness
  if (!isSlugAvailableInSheet(slugSheet, slug)) {
    return { success: false, message: 'This link is already taken. Please choose another.' };
  }

  var now = new Date().toISOString();

  // 1. Personal Details
  var pdSheet = getOrCreateSheet(ss, 'PersonalDetails', ['slug','name','passion','profession','email','phone1','phone2','bio','created_at']);
  pdSheet.appendRow([slug, d.name||'', d.passion||'', d.profession||'', d.email||'', d.phone1||'', d.phone2||'', d.bio||'', now]);

  // 2. Social Accounts
  var saSheet = getOrCreateSheet(ss, 'SocialAccounts', ['slug','platform','url']);
  var socials = d.socials || [];
  socials.forEach(function(s) {
    saSheet.appendRow([slug, s.platform||'', s.url||'']);
  });

  // 3. Projects
  var prSheet = getOrCreateSheet(ss, 'Projects', ['slug','title','description','link','embed']);
  var projects = d.projects || [];
  projects.forEach(function(p) {
    prSheet.appendRow([slug, p.title||'', p.desc||'', p.link||'', p.embed||'']);
  });

  // 4. Register slug
  slugSheet.appendRow([slug, now]);

  return { success: true, slug: slug };
}

// ── GET PORTFOLIO ─────────────────────────────────────────────────────────────
function getPortfolio(slug) {
  if (!slug) return { error: 'No slug provided' };
  slug = slug.toLowerCase().trim();

  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  // Personal details
  var pdSheet = ss.getSheetByName('PersonalDetails');
  if (!pdSheet) return { error: 'Not found' };

  var pdData = pdSheet.getDataRange().getValues();
  var headers = pdData[0];
  var row = null;
  for (var i = 1; i < pdData.length; i++) {
    if (pdData[i][0] === slug) { row = pdData[i]; break; }
  }
  if (!row) return { error: 'Folio not found' };

  var portfolio = {};
  headers.forEach(function(h, idx) { portfolio[h] = row[idx]; });

  // Socials
  var saSheet = ss.getSheetByName('SocialAccounts');
  portfolio.socials = [];
  if (saSheet) {
    var saData = saSheet.getDataRange().getValues();
    for (var j = 1; j < saData.length; j++) {
      if (saData[j][0] === slug) {
        portfolio.socials.push({ platform: saData[j][1], url: saData[j][2] });
      }
    }
  }

  // Projects
  var prSheet = ss.getSheetByName('Projects');
  portfolio.projects = [];
  if (prSheet) {
    var prData = prSheet.getDataRange().getValues();
    for (var k = 1; k < prData.length; k++) {
      if (prData[k][0] === slug) {
        portfolio.projects.push({ title: prData[k][1], desc: prData[k][2], link: prData[k][3], embed: prData[k][4] });
      }
    }
  }

  return portfolio;
}

// ── HELPERS ───────────────────────────────────────────────────────────────────
function isSlugAvailable(slug) {
  if (!slug) return false;
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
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
