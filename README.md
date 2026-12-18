# 🌿 FolioTree

> Build a stunning, shareable portfolio in minutes — no code needed.

FolioTree is a free portfolio builder for artists, musicians, influencers, bloggers, vloggers, and creators. Add your details, customize your layout, and get a unique link to share with the world.

## ✨ Features

- **Drag-and-drop section builder** — Add Identity, Bio, Contact, Social Links, and Projects sections
- **Custom folio link** — e.g. `foliotree.app/yourname`
- **All social platforms** — Instagram, YouTube, Spotify, GitHub, Behance, and more
- **Projects & Works** — Paste a link or embed code for any project
- **Animated public folio** — Neon gradients, smooth animations, mobile-ready
- **Google Sheets backend** — All data stored via Google Apps Script (no server needed)
- **Instant publish** — Save and your folio is live immediately

## 📁 Project Structure

```
foliotree/
├── index.html                  # Homepage
├── customize-ownfolio.html     # Folio builder
├── folio.html                  # Public folio display page
├── css/
│   ├── style.css               # Homepage styles
│   ├── customize.css           # Builder styles
│   └── folio.css               # Public folio styles
├── js/
│   ├── main.js                 # Homepage interactions
│   ├── customize.js            # Builder logic + Google Sheets save
│   └── folio.js                # Public folio renderer
├── gs/
│   └── Code.gs                 # Google Apps Script backend
├── README.md
├── TODO.md
└── SETUP.md
```

## 🗂️ Google Sheets Structure

Sheet ID: `1PzG7BOV6OKUvxi-UeYcuSG7ECRozrElzd4xRro9RZ0s`

| Sheet | Columns |
|---|---|
| `PersonalDetails` | slug, name, passion, profession, email, phone1, phone2, bio, created_at |
| `SocialAccounts` | slug, platform, url |
| `Projects` | slug, title, description, link, embed |
| `Slugs` | slug, created_at |

## 🚀 Quick Start

See [SETUP.md](SETUP.md) for full deployment instructions.

## 🛣️ Roadmap

See [TODO.md](TODO.md) for planned features.
