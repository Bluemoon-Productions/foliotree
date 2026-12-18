# 🚀 FolioTree — Setup Guide

## Step 1: Deploy Google Apps Script

1. Open the Google Sheet:
   [https://docs.google.com/spreadsheets/d/1PzG7BOV6OKUvxi-UeYcuSG7ECRozrElzd4xRro9RZ0s](https://docs.google.com/spreadsheets/d/1PzG7BOV6OKUvxi-UeYcuSG7ECRozrElzd4xRro9RZ0s)

2. Go to **Extensions → Apps Script**

3. Delete any existing code and paste the contents of `gs/Code.gs`

4. Click **Save** (💾), then click **Deploy → New deployment**

5. Settings:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**

6. Click **Deploy** → Copy the **Web App URL**

7. Paste the URL in **two places**:
   - `js/customize.js` → line 2: `const APPS_SCRIPT_URL = 'PASTE_HERE';`
   - `js/folio.js` → line 1: `const APPS_SCRIPT_URL = 'PASTE_HERE';`

> ⚠️ Every time you edit `Code.gs`, create a **new deployment** (not update) to avoid caching issues.

---

## Step 2: Deploy to Vercel

### Option A — Via Vercel CLI

```bash
npm install -g vercel
cd foliotree
vercel
```

Follow the prompts. Vercel will detect it as a static site automatically.

### Option B — Via Vercel Dashboard

1. Push your project to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project**
3. Import your GitHub repository
4. Framework Preset: **Other** (static site)
5. Root Directory: `/` (leave default)
6. Click **Deploy**

---

## Step 3: Update Base URL

After deploying to Vercel, update the base URL in `js/customize.js`:

```js
const BASE_URL = 'https://bm-foliotree.vercel.app/';
```

Replace `https://bm-foliotree.vercel.app/` with your actual Vercel domain.

---

## Step 4: Custom Domain (Optional)

1. In Vercel dashboard → your project → **Settings → Domains**
2. Add your custom domain (e.g. `foliotree.app`)
3. Update DNS records as instructed by Vercel
4. Update `BASE_URL` in `js/customize.js` to your custom domain

---

## ✅ Checklist

- [ ] Apps Script deployed and URL copied
- [ ] `APPS_SCRIPT_URL` updated in `js/customize.js` and `js/folio.js`
- [ ] Project pushed to GitHub
- [ ] Deployed to Vercel
- [ ] `BASE_URL` updated in `js/customize.js`
- [ ] Test: Create a folio → Save → Open the link
