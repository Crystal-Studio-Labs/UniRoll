# Changelog

All notable changes to **UniRoll** by **[Crystal Studio Labs](https://github.com/Crystal-Studio-Labs)** are documented in this file.

---

## [Unreleased] — 2026-12-18

### Added
- **InkMD-Inspired Launch Splash Screen (`js/splash.js`, `index.html`, `styles.css`, `tests/splash.test.js`)**: Added a theme-adaptive (`White` / `Black` / `Auto`) launch splash screen featuring UniRoll's vector ledger mark, two-tone `UNIROLL` wordmark, hairline progress indicator, `Developed By Crystal Studio Labs` footer, pre-paint theme/accent/scroll-lock script, `prefers-reduced-motion` support, instant click/tap/`Esc` skip (`?nosplash=1` / `?splash=0` override), and 7 unit tests (`30/30` total suite passing).

### Changed
- **PWA Manifest & Cache Alignment (`manifest.webmanifest`, `sw.js`)**: Updated `manifest.webmanifest` `background_color` / `theme_color` to `#ffffff`, precached `js/splash.js`, and bumped Service Worker cache to `uniroll-pwa-v5`.
- **Primary Hosting Migrated to Vercel (`https://uniroll.vercel.app/`)**: Moved production hosting from Netlify to Vercel to eliminate the Netlify free-tier bottom HUD overlay interfering with `#mobile-bottom-nav` on phones, while preserving `netlify.toml` alongside `vercel.json`.
- **Service Worker & Vercel Routing Fix (`vercel.json`, `sw.js`)**: Disabled `cleanUrls` (`"cleanUrls": false`) in `vercel.json` so `/index.html` returns `200 OK` directly instead of a `308` redirect during `sw.js` precaching, and bumped the Service Worker cache to `uniroll-pwa-v4`.
- **SEO, Social Card & Documentation Alignment**: Updated canonical/OpenGraph/Twitter tags, `robots.txt`, `sitemap.xml`, `llms.txt`, `assets/social/og-image.png`, `index.html` About dialog, `ARCHITECTURE.md`, and `README.md` to reference `https://uniroll.vercel.app/`.

---

## [1.0.0] — 2026-12-18

### Added
- **Universal Rebrand (`UniRoll`)**: Complete rebrand under Crystal Studio Labs with custom geometric ledger SVG icon, adaptive maskable PNG icons (`192px`, `512px`, `180px` Apple touch icon), and `manifest.webmanifest`.
- **Link-Only Institution Branding (`js/branding.js`, `js/config.js`)**: Custom college name, department subtitle, `http(s)://` logo link input (no file upload), WCAG-contrast accent color picker & presets, Light/Dark/Auto theme toggle, and smart CORS export fallback to SVG monogram.
- **Flexible Rosters & Presets (`js/parser.js`, `js/storage.js`)**: Configurable `startRoll`–`endRoll` (up to 500), prefixes, zero-padding, excluded rolls, optional student name rosters, `Mark Present` / `Mark Absent` mode toggle, range input syntax (`1-10`), click-to-toggle grid tiles, multi-class presets, and daily history log (`uniroll_register_v2` with migration from legacy `rollcall-register-entry`).
- **Share & Backup Workflows**: Shareable `?cfg=` configuration links and full JSON backup export/restore.
- **InkMD Studio UI/UX, About & Mobile Bottom Nav**: Full-viewport split-pane workspace, White / Black / Auto themes, `Ctrl+K` / `Cmd+K` Command Palette, `EXPORT ▾` menu, **About UniRoll** modal, and 5-tab mobile bottom navigation menu (`Entry`, `Register`, `Export`, `History`, `Menu`) with bottom action sheets.
- **SEO, GEO, AEO & Social Card**: Added `robots.txt`, `sitemap.xml`, `llms.txt`, JSON-LD (`SoftwareApplication` + `FAQPage`), OpenGraph + Twitter meta tags, and a generated `1200×630` preview card (`assets/social/og-image.png`).
- **Offline-First Export & PWA Suite (`js/export.js`, `js/pwa.js`, `sw.js` `uniroll-pwa-v3`, `netlify.toml`, `vendor/`, `assets/fonts/`)**: Bundled `html2canvas@1.4.1`, `jsPDF@2.5.1`, and `Manrope` / `DM Mono` WOFF2 fonts; added PNG, A4 PDF, Web Share API, WhatsApp-ready text summary, UTF-8 CSV, and `@media print` exports, paired with a quick-save status strip and responsive bottom action sheets on mobile.
- **Test & Security Suite (`tests/`, `SECURITY.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`)**: 23 Node built-in tests (`node --test tests/*.test.js`), strict URL/input sanitization, and Vercel HTTP security headers (`vercel.json`).
