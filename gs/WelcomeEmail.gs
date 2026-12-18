// ── FolioTree — Welcome Email ─────────────────────────────────────────────────
// File : WelcomeEmail.gs
// Add this file to the same Apps Script project as Code.gs.
// Called automatically by savePortfolio() in Code.gs.
//
// IMPORTANT — for the "from" address to work:
//   The Apps Script project must be owned by bluemoonproduction2023@gmail.com
//   OR that address must be added as a Send-As alias in the owning account's
//   Gmail settings (Settings → Accounts → Send mail as → Add another address).
// ─────────────────────────────────────────────────────────────────────────────

var SENDER_EMAIL = 'bluemoonproduction2023@gmail.com';
var SENDER_NAME  = 'Bluemoon Production Team';

function sendWelcomeEmail(email, name, slug, folioUrl, password) {
  var loginUrl = folioUrl.split('folio.html')[0] + 'login.html';
  var subject  = '🌿 Welcome to FolioTree — Your Folio is Live!';

  // ── Plain-text fallback ───────────────────────────────────────────────────
  var body = 'Hi ' + (name || 'Creator') + ',\n\n'
    + 'Congratulations! Your FolioTree portfolio is now live. 🎉\n\n'
    + '🔗 Your Folio Link:\n' + folioUrl + '\n\n'
    + '🔐 Login Credentials:\n'
    + '   Username : ' + slug + '\n'
    + '   Password : ' + password + '\n\n'
    + 'Log in to edit your folio anytime:\n' + loginUrl + '\n\n'
    + '---\n'
    + 'Best Regards,\n'
    + 'Bluemoon Production Team\n\n'
    + "We're looking forward to connecting with you!";

  // ── HTML email ────────────────────────────────────────────────────────────
  var htmlBody = ''
    + '<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;background:#0a0a0f;color:#e2e2f0;border-radius:16px;overflow:hidden;border:1px solid #1e1e30;">'

    // Header
    + '<div style="background:linear-gradient(135deg,#7c3aed,#06b6d4);padding:36px 32px 28px;text-align:center;">'
    +   '<h1 style="margin:0;font-size:30px;color:#ffffff;letter-spacing:-0.5px;">&#127807; FolioTree</h1>'
    +   '<p style="margin:10px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">Your creative portfolio is live!</p>'
    + '</div>'

    // Body
    + '<div style="padding:36px 32px;">'
    +   '<p style="font-size:16px;margin:0 0 10px;color:#e2e2f0;">Hi <strong>' + (name || 'Creator') + '</strong>,</p>'
    +   '<p style="color:#a0a0c0;line-height:1.7;margin:0 0 24px;">Congratulations! &#127881; Your FolioTree portfolio is now live and ready to share with the world.</p>'

    // Folio link box
    +   '<div style="background:#13131f;border:1px solid #1e1e30;border-radius:12px;padding:20px;margin-bottom:20px;">'
    +     '<p style="margin:0 0 8px;font-size:11px;color:#7070a0;text-transform:uppercase;letter-spacing:.1em;font-weight:700;">Your Folio Link</p>'
    +     '<a href="' + folioUrl + '" style="color:#a78bfa;font-size:15px;font-weight:600;word-break:break-all;text-decoration:none;">' + folioUrl + '</a>'
    +   '</div>'

    // Credentials box
    +   '<div style="background:#13131f;border:1px solid #1e1e30;border-radius:12px;padding:20px;margin-bottom:20px;">'
    +     '<p style="margin:0 0 14px;font-size:11px;color:#7070a0;text-transform:uppercase;letter-spacing:.1em;font-weight:700;">Login Credentials</p>'
    +     '<p style="margin:0 0 8px;font-size:14px;color:#e2e2f0;">&#128100; <strong>Username:</strong>&nbsp; ' + slug + '</p>'
    +     '<p style="margin:0 0 18px;font-size:14px;color:#e2e2f0;">&#128273; <strong>Password:</strong>&nbsp; ' + password + '</p>'
    +     '<a href="' + loginUrl + '" style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#06b6d4);color:#ffffff;padding:11px 24px;border-radius:8px;font-size:13px;font-weight:700;text-decoration:none;">Login to Edit Folio &#8594;</a>'
    +   '</div>'

    +   '<p style="color:#a0a0c0;font-size:13px;line-height:1.6;margin:0;">Keep your credentials safe. You can update your folio anytime by logging in.</p>'
    + '</div>'

    // Footer
    + '<div style="padding:24px 32px;border-top:1px solid #1e1e30;text-align:center;">'
    +   '<p style="margin:0 0 4px;font-size:14px;color:#e2e2f0;font-weight:600;">Best Regards,</p>'
    +   '<p style="margin:0 0 4px;font-size:15px;color:#a78bfa;font-weight:700;">Bluemoon Production Team</p>'
    +   '<p style="margin:10px 0 0;font-size:13px;color:#7070a0;">We\'re looking forward to connecting with you!</p>'
    + '</div>'

    + '</div>';

  // ── Send via GmailApp so "from" address is respected ─────────────────────
  GmailApp.sendEmail(email, subject, body, {
    from:     SENDER_EMAIL,
    name:     SENDER_NAME,
    htmlBody: htmlBody
  });
}
