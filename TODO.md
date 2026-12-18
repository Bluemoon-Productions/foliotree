# 📋 FolioTree — TODO

## 🔥 High Priority
- [ ] Connect Google Apps Script URL in `js/customize.js` and `js/folio.js`
- [ ] Test save & retrieve flow end-to-end with Google Sheets
- [ ] Add form validation (required fields, email format, URL format)
- [ ] Handle duplicate slug gracefully in the UI

## 🎨 UI / UX
- [ ] Add drag-to-reorder sections in the builder
- [ ] Add a live preview panel in the builder
- [ ] Add profile photo upload (Google Drive or base64)
- [ ] Add theme picker for the public folio (color accent options)
- [ ] Add section for "Skills / Tags"

## ⚙️ Features
- [ ] Edit existing folio (fetch by slug + secret token)
- [ ] Delete folio option
- [ ] Analytics: view count per folio
- [ ] QR code generator for folio link
- [ ] SEO meta tags on folio.html (og:title, og:image)

## 🔒 Security
- [ ] Rate limiting on Apps Script (prevent spam saves)
- [ ] Sanitize embed code on the server side before storing
- [ ] Add a simple edit token so only the creator can update their folio

## 🚀 Deployment
- [ ] Deploy to Vercel (see SETUP.md)
- [ ] Set up custom domain
- [ ] Add Google Analytics
