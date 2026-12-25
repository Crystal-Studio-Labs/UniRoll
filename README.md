<div align="center">

<a href="https://uniroll.vercel.app/">
  <img src="assets/icons/icon.svg" alt="UniRoll Logo" width="96" height="96" />
</a>

# UniRoll

**Universal, Offline-First Attendance Register PWA for Any College, Department, or Class.**  
Built by **[Crystal Studio Labs](https://github.com/Crystal-Studio-Labs)** with **InkMD-Inspired Studio UI**, **Link-Only Institution Branding**, **White / Black / Auto Themes**, **Offline PNG/PDF/CSV Export**, and **Responsive Mobile Bottom Navigation**.

<p>
  <a href="https://uniroll.vercel.app/">🌐 Launch Web App</a> •
  <a href="https://github.com/Crystal-Studio-Labs/UniRoll/releases">📦 Releases</a> •
  <a href="#-preview-gallery">🖼️ Gallery</a> •
  <a href="#-key-capabilities">✨ Features</a> •
  <a href="#-link-only-logo--cors-behavior">🔗 Link Branding</a> •
  <a href="#-architecture">⚙️ Architecture</a> •
  <a href="#-quick-start--testing">🚀 Quick Start</a> •
  <a href="SECURITY.md">🛡️ Security</a>
</p>

<!-- Core Tech Stack -->
[![HTML5](https://img.shields.io/badge/HTML5-Semantic-E34F26?style=for-the-badge&logo=html5&logoColor=white)](index.html)
[![CSS3](https://img.shields.io/badge/CSS3-White%20%2F%20Black%20%2F%20Auto-1572B6?style=for-the-badge&logo=css3&logoColor=white)](styles.css)
[![JavaScript](https://img.shields.io/badge/JavaScript-Zero%20Build%20UMD-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](js/app.js)
[![PWA](https://img.shields.io/badge/PWA-Offline%20First-176b5a?style=for-the-badge&logo=pwa&logoColor=white)](manifest.webmanifest)
[![Node Test](https://img.shields.io/badge/Tests-23%2F23%20Passing-339933?style=for-the-badge&logo=node.js&logoColor=white)](tests/parser.test.js)
[![Vercel](https://img.shields.io/badge/Hosted%20On-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://uniroll.vercel.app/)

<!-- Project Health & Release Metadata -->
[![Live Demo](https://img.shields.io/badge/Live%20Web%20App-uniroll.vercel.app-ea580c?style=for-the-badge&logo=vercel&logoColor=white)](https://uniroll.vercel.app/)
[![Release](https://img.shields.io/github/v/release/Crystal-Studio-Labs/UniRoll?style=for-the-badge&color=ea580c&logo=github)](https://github.com/Crystal-Studio-Labs/UniRoll/releases/latest)
[![License](https://img.shields.io/badge/License-MIT-176b5a?style=for-the-badge)](LICENSE)
[![Stars](https://img.shields.io/github/stars/Crystal-Studio-Labs/UniRoll?style=for-the-badge&color=FFD700&logo=star)](https://github.com/Crystal-Studio-Labs/UniRoll/stargazers)
[![Forks](https://img.shields.io/github/forks/Crystal-Studio-Labs/UniRoll?style=for-the-badge&color=E91E63&logo=git)](https://github.com/Crystal-Studio-Labs/UniRoll/network/members)
[![Last Commit](https://img.shields.io/github/last-commit/Crystal-Studio-Labs/UniRoll?style=for-the-badge&color=orange&logo=git)](https://github.com/Crystal-Studio-Labs/UniRoll/commits/main)

<br />

<img src="https://count.getloli.com/@UniRoll?theme=3d-num&darkmode=1" alt="UniRoll Visitor Counter" />

</div>

---

> [!TIP]
> **Universal & Zero Lock-In — Built for Any Institution**  
> Customize your college name, department, accent color, and **link-only college logo** (`https://...`, zero file upload needed), then generate a **shareable setup link (`?cfg=...`)** so every faculty member or class representative gets the exact same configured register in one click.

---

## 🖼️ Preview Gallery

### Cross-Form-Factor Showcase

<table align="center">
  <thead>
    <tr>
      <th width="70%">Desktop Workspace — White &amp; Black Themes</th>
      <th width="30%">Mobile PWA — Register Card &amp; Bottom Navigation Bar</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center" valign="middle">
        <img src="assets/screenshots/uniroll-desktop-light.png" alt="UniRoll Desktop Light Mode" width="100%" />
      </td>
      <td align="center" valign="middle" rowspan="2">
        <img src="assets/screenshots/uniroll-mobile-view.png" alt="UniRoll Mobile View" width="240" />
      </td>
    </tr>
    <tr>
      <td align="center" valign="middle">
        <img src="assets/screenshots/uniroll-desktop-dark.png" alt="UniRoll Desktop Dark Mode" width="100%" />
      </td>
    </tr>
  </tbody>
</table>

---

## ✨ Key Capabilities

| Area | Capabilities Included |
| :--- | :--- |
| **Link-Only Institution Branding** | Set your **Institution Name**, **Department**, **Custom Accent Color** (with WCAG contrast calculation), **White / Black / Auto Themes**, and **College Logo URL** (`http://` / `https://` only — zero file upload). Automatically generates an SVG monogram fallback whenever no logo is set or an external host blocks canvas capture. |
| **Studio Workspace, About & Mobile Nav** | Full-viewport split-pane desktop interface with **Command Palette (`Ctrl+K` / `Cmd+K`)**, `Ctrl+S` save shortcut, `EXPORT ▾` dropdown menu, **About UniRoll** modal, and a 5-tab **Mobile Bottom Navigation Bar** (`Entry`, `Register`, `Export`, `History`, `Menu`) with `>= 44px` touch targets. |
| **Fully Flexible Roll Rosters** | Configure custom **Start → End Roll Numbers** (up to 500 active rolls), **Roll Prefixes** (e.g., `24CSE`), **Zero-Padding** (`24CSE01`), **Excluded Rolls** (dropped/lateral numbers), **Grouping Size** (`4`, `5`, `10`, or `Auto`), and optional **Student Name Rosters** (`Roll, Name`). |
| **Fast Dual-Mode Attendance Entry** | Switch instantly between **Mark Present** and **Mark Absent**, paste spaces/commas/newlines/ranges (`1-10`, `24CSE01-24CSE05`), get strict feedback for invalid/out-of-range/duplicate tokens, or click/tap any roll tile directly in the register grid to flip **P / A**. |
| **Multi-Class Presets & History** | Save, duplicate, and switch between multiple class presets (`Section`, `Subject`, `Faculty`, `Period`). Log daily registers into searchable **Attendance History** (up to 365 entries) with JSON backup/restore and automatic migration from legacy local storage keys. |
| **Shareable Config URLs (`?cfg=`)** | Encode institution branding, logo URL, accent color, and class roll configuration into a single compact URL link so anyone opening it can apply the setup immediately. |
| **100% Offline-First PWA & Exports** | Exports **PNG**, **A4 PDF** (auto portrait/landscape), **Web Share (`navigator.share`)**, **WhatsApp/Text Summary**, **UTF-8 CSV**, and **Print Sheet (`@media print`)** — powered by locally bundled `html2canvas@1.4.1`, `jsPDF@2.5.1`, local `Manrope` + `DM Mono` fonts, `manifest.webmanifest`, and `sw.js`. |

---

## 🔗 Link-Only Logo & CORS Behavior

UniRoll intentionally keeps institution logos **100% link-based** (no file upload inputs anywhere in the UI):

1. Paste any public `https://` or `http://` image link inside **Setup → Institution & Logo**.
2. UniRoll displays the image live in both the topbar and the register card (`referrerPolicy="no-referrer"`).
3. In parallel, `js/branding.js` probes whether the remote host permits cross-origin pixel access (`CORS`):
   - **CORS-enabled host**: Exported **PNG** and **PDF** files embed your remote college logo cleanly (even offline while cached in memory).
   - **CORS-restricted host**: Your logo still renders in the live app and **Browser Print / Save as PDF**, while PNG/`jsPDF` exports automatically swap in your crisp SVG institution monogram instead of failing with a browser `SecurityError`.

---

## ⚙️ Architecture

```mermaid
flowchart TD
    Share["Shareable URL (?cfg=...)"] --> Config["js/config.js — Validation, Sanitization & Accent Tokens"]
    Storage["js/storage.js — uniroll_register_v2 + Presets + History"] --> App["js/app.js — Reactive UI Controller"]
    Config --> App
    App --> Parser["js/parser.js — Roster Builder, Range Parser & Toggle Sync"]
    App --> Branding["js/branding.js — Link-Only Logo, CORS Probe & SVG Monogram"]
    App --> Export["js/export.js — PNG, PDF, Share, CSV, Summary & Print"]
    App --> PWA["js/pwa.js — Service Worker, Install Prompt & Offline State"]
    Local["vendor/ + assets/fonts/ + assets/icons/"] --> Export
    SW["sw.js (uniroll-pwa-v5) + manifest.webmanifest"] --> PWA
```

Read the complete subsystem breakdown in [ARCHITECTURE.md](ARCHITECTURE.md) and threat model in [SECURITY.md](SECURITY.md).

---

## 🚀 Quick Start & Testing

UniRoll runs with **zero build step** on any static file server:

```bash
git clone https://github.com/Crystal-Studio-Labs/UniRoll.git
cd UniRoll
python3 -m http.server 4173
```

Open `http://localhost:4173` in your browser (note: Service Worker offline caching and PWA install require `http://localhost` or `https://`).

### Run Automated Tests & Syntax Checks

```bash
node --test tests/*.test.js
for f in js/*.js sw.js; do node --check "$f"; done
```

### Deploy to Vercel or Netlify

- **Vercel (Primary Production Host)**: Live at [uniroll.vercel.app](https://uniroll.vercel.app/) via [vercel.json](vercel.json) (Framework Preset **Other**, `cleanUrls: false` for direct `/index.html` Service Worker precaching, security headers, `no-cache` on `/sw.js`, and `/manifest.webmanifest` content-type).
- **Netlify (Optional Secondary Config)**: [netlify.toml](netlify.toml) (`publish = "."`) is preserved for optional static hosting or forks. *(Note: Netlify's free plan injects a bottom-corner HUD pill that can overlap mobile bottom navigation unless disabled or hosted on Vercel.)*

---

## 📁 Project Structure

```text
UniRoll/
├── index.html                        # App shell, setup/About modals, sheets & mobile nav
├── styles.css                        # White/Black themes, bottom nav & @media print
├── manifest.webmanifest              # Standalone PWA manifest & app shortcuts
├── sw.js                             # Offline-first Service Worker (uniroll-pwa-v5)
├── vercel.json                       # Vercel primary static routing, manifest MIME & security headers
├── netlify.toml                      # Optional Netlify static publish, security & PWA headers
├── robots.txt                        # Search & AI crawler directives (SEO / AEO / GEO)
├── sitemap.xml                       # XML sitemap for https://uniroll.vercel.app/
├── llms.txt                          # Machine-readable AI discovery spec
├── js/
│   ├── app.js                        # Studio UI controller, Ctrl+K Command Palette & interactive grid
│   ├── branding.js                   # Link-only logo loader, CORS probe & White/Black/Auto applier
│   ├── config.js                     # Schemas, http(s) URL guard, accent tokens & ?cfg= codec
│   ├── export.js                     # PNG, PDF, Web Share, CSV, summary text & print engine
│   ├── parser.js                     # Flexible roll builder, range/prefix parser & date utils
│   ├── pwa.js                        # Install prompt, offline status & SW update lifecycle
│   ├── splash.js                     # InkMD-inspired launch splash & click/Esc skip
│   └── storage.js                    # Versioned localStorage persistence, presets & history
├── vendor/                           # Offline-bundled html2canvas@1.4.1 & jsPDF@2.5.1
├── assets/
│   ├── fonts/                        # Locally bundled Manrope & DM Mono WOFF2 fonts
│   ├── icons/                        # Vector SVG & PNG/maskable PWA icons
│   ├── screenshots/                  # Desktop Light, Desktop Dark & Mobile gallery previews
│   └── social/                       # 1200x630 OpenGraph & Twitter preview card (og-image.png)
├── tests/                            # Node built-in unit tests (config, parser, storage)
├── ARCHITECTURE.md                   # System architecture & data-flow reference
├── CHANGELOG.md                      # Version release history
├── CONTRIBUTING.md                   # Development workflow & contribution standards
├── LICENSE                           # MIT License
└── SECURITY.md                       # Security architecture & vulnerability disclosure
```

---

## ⭐ Star History

<div align="center">
  <a href="https://www.star-history.com/#Crystal-Studio-Labs/UniRoll&Date">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=Crystal-Studio-Labs/UniRoll&type=Date&theme=dark" />
      <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=Crystal-Studio-Labs/UniRoll&type=Date" />
      <img alt="Star History Chart" src="https://api.star-history.com/svg?repos=Crystal-Studio-Labs/UniRoll&type=Date" />
    </picture>
  </a>
</div>

---

<div align="center">
  <p><strong>© 2026 <a href="https://github.com/Crystal-Studio-Labs">Crystal Studio Labs</a></strong></p>
  <p>
    <a href="LICENSE">MIT License</a> •
    <a href="ARCHITECTURE.md">Architecture</a> •
    <a href="CONTRIBUTING.md">Contributing</a> •
    <a href="SECURITY.md">Security Policy</a> •
    <a href="CHANGELOG.md">Changelog</a> •
    <a href="https://github.com/Crystal-Studio-Labs/UniRoll/releases">Releases</a> •
    <a href="https://uniroll.vercel.app/">Live Web App</a>
  </p>
</div>
