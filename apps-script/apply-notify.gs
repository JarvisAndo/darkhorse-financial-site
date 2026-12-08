/**
 * Dark Horse Financial: "Apply Online" alert.
 * Logs every applicant who clicks Apply Online on DHFLending.com to a Google Sheet
 * and emails Jarvis, with a one-click pre-written note to Chad Russell at Crebrid.
 *
 * SETUP (about 5 minutes, signed in as jarvis@dhflending.com):
 * 1. Create a Google Sheet named "DHF Apply Online Log".
 * 2. In that Sheet: Extensions > Apps Script. Delete the sample code, paste this whole file, Save.
 * 3. Deploy > New deployment > gear icon > Web app.
 *      Execute as: Me.  Who has access: Anyone.  Click Deploy, approve permissions.
 * 4. Copy the Web app URL (ends in /exec) and send it to Claude, or paste it into
 *    NOTIFY_URL at the top of assets/apply-gate.js.
 */

var NOTIFY_TO = 'jarvis@dhflending.com';
var REP_EMAIL = 'crussell@crebrid.com';
var REP_NAME  = 'Chad';

function doPost(e) {
  var d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return ok_(); }
  var clean = function (v) { return String(v || '').slice(0, 200); };
  var first = clean(d.first), last = clean(d.last), name = (first + ' ' + last).trim() || 'Unknown';

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Received', 'First', 'Last', 'Email', 'Phone', 'Property', 'Program', 'Page', 'Chad notified?']);
  }
  sheet.appendRow([new Date(), first, last, clean(d.email), clean(d.phone), clean(d.property), clean(d.program), clean(d.page), '']);

  var chadSubject = 'New application started: ' + name + ' (Dark Horse Financial client)';
  var chadBody = 'Hi ' + REP_NAME + ',\n\n' +
    'Heads up: ' + name + ' just started an application through my website. This borrower is my client, ' +
    'so please make sure the file is assigned to me.\n\n' +
    'Borrower: ' + name + '\nEmail: ' + clean(d.email) + '\nPhone: ' + clean(d.phone) +
    '\nProperty: ' + (clean(d.property) || 'not provided') + '\nProgram: ' + clean(d.program) + '\n\n' +
    'Thanks,\nJarvis Anderson\nDark Horse Financial\n602-962-9222';
  var mailto = 'mailto:' + REP_EMAIL + '?subject=' + encodeURIComponent(chadSubject) + '&body=' + encodeURIComponent(chadBody);

  var html =
    '<p><b>' + esc_(name) + '</b> clicked Apply Online on DHFLending.com and was sent to the Crebrid application.</p>' +
    '<table cellpadding="4">' +
    '<tr><td>Email</td><td>' + esc_(clean(d.email)) + '</td></tr>' +
    '<tr><td>Phone</td><td>' + esc_(clean(d.phone)) + '</td></tr>' +
    '<tr><td>Property</td><td>' + esc_(clean(d.property)) + '</td></tr>' +
    '<tr><td>Program</td><td>' + esc_(clean(d.program)) + '</td></tr></table>' +
    '<p><a href="' + mailto + '" style="background:#C9A24B;color:#0E1014;padding:10px 16px;border-radius:6px;text-decoration:none;font-weight:bold">Email Chad that this client is mine</a></p>' +
    '<p style="color:#777;font-size:12px">If the button does not open your mail app, copy this note to ' + REP_EMAIL + ':</p>' +
    '<pre style="font-family:inherit;color:#333">' + esc_(chadBody) + '</pre>';

  MailApp.sendEmail({ to: NOTIFY_TO, subject: 'Crebrid application started: ' + name, htmlBody: html, replyTo: clean(d.email) || NOTIFY_TO });
  return ok_();
}

function esc_(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function ok_() { return ContentService.createTextOutput('ok'); }
