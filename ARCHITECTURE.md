# 🏛️ UniRoll — Architecture & System Design

<div align="center">

[![PWA Ready](https://img.shields.io/badge/PWA-Offline%20First-176b5a?style=for-the-badge&logo=pwa&logoColor=white)](manifest.webmanifest)
[![Zero Build](https://img.shields.io/badge/Build-Zero%20Bundler%20UMD-1d4ed8?style=for-the-badge&logo=javascript&logoColor=white)](js/app.js)
[![Test Runner](https://img.shields.io/badge/Tests-Node%20Built--In-339933?style=for-the-badge&logo=node.js&logoColor=white)](tests/parser.test.js)
[![Security Policy](https://img.shields.io/badge/Security-Client--Side%20Isolated-c94e45?style=for-the-badge)](SECURITY.md)

</div>

> **Universal Attendance Architecture // Crystal Studio Labs**  
> *Technical reference for UniRoll's zero-build modular state engine, link-only CORS branding pipeline, and offline-first PWA cache lifecycle.*

---

## 1. System Topology Overview

```mermaid
flowchart TD
    URL["Share URL (?cfg=...)"] --> Config["js/config.js — Schema, Sanitization & Accent Tokens"]
    Store["js/storage.js — uniroll_register_v2 & Legacy Migration"] --> App["js/app.js — State & Accessible UI Controller"]
    Config --> App
    App --> Parser["js/parser.js — Roster, Range/Prefix Parser & Present/Absent Mode"]
    App --> Branding["js/branding.js — Link-Only Logo Loader, CORS Probe & Monogram"]
    App --> Export["js/export.js — PNG, PDF, Web Share, CSV, Text & Print"]
    App --> PWA["js/pwa.js — Service Worker, Install Prompt & Offline Status"]
    Vendor["vendor/ (html2canvas + jsPDF) & assets/fonts/"] --> Export
    SW["sw.js (uniroll-pwa-v5) + manifest.webmanifest"] --> PWA
```

---

## 2. Core Subsystems

### A. Zero-Build Dual UMD Module Layer
Every module under `js/` uses a standard UMD wrapper attaching APIs onto `globalThis.UniRoll.<module>` when loaded via `<script defer>` in browsers and exporting via `module.exports` when imported by Node's built-in test runner (`node --test`). This allows UniRoll to operate directly on static hosts (`vercel.json`), local Python/Node servers, or `file://` without Vite, Webpack, or Babel.

### B. Link-Only Logo & Smart CORS Export Pipeline
1. **Strict Validation**: `js/config.js` (`isValidLogoUrl`) allows only explicit `http://` or `https://` links — rejecting `javascript:`, `data:`, `blob:`, `file:`, and relative paths. No file upload surface exists.
2. **Visual Preview vs. Canvas Probe (`js/branding.js`)**: External logos render in `<img>` elements with `referrerPolicy="no-referrer"`, while a parallel `fetch(url, { mode: 'cors', credentials: 'omit' })` probe converts CORS-allowed images into an in-memory `data:` URL.
3. **Graceful Export Swap (`js/export.js`)**: During `html2canvas` capture, `onclone` swaps `[data-export-logo]` to the in-memory `data:` URL (`cors-ready`) or to an XML-escaped inline SVG monogram (`cors-blocked`), preventing `SecurityError` tainted-canvas failures on PNG/PDF exports. Native `@media print` renders the linked image directly.

### C. Flexible Roster & Bidirectional Sync Engine (`js/parser.js`)
- Generates up to `500` active roll entries per class preset from `startRoll` to `endRoll`, skipping `excludedRolls`, formatting `prefix` + `zeroPad`, and mapping optional student names (`parseRosterNames`).
- Tokenizes spaces, commas, semicolons, numeric ranges (`1-10`, `5..12`), and prefixed ranges (`24CSE01-24CSE05`) while rejecting malformed tokens (`1.5`, `12abc`, reversed ranges) into explicit feedback arrays.
- Clicking any `<button class="roll">` tile in the grid updates the text input via `toggleRollInText` and condenses consecutive runs of `>= 3` rolls automatically.

### D. Persistence & Legacy Migration (`js/storage.js`)
- Persists state under `uniroll_register_v2` (`branding`, `presets`, `activePresetId`, `draft`, and up to `365` deduplicated `history` records).
- Automatically migrates prior `rollcall_register_v2` and legacy `rollcall-register-entry` entries when `uniroll_register_v2` is absent, and catches `QuotaExceededError` safely.

### E. Offline-First PWA & Mobile Capture (`sw.js`, `js/export.js`)
- `sw.js` (`uniroll-pwa-v5`) precaches all 23 core app shell, `vendor/`, `assets/fonts/`, and `assets/icons/` files, serving same-origin assets cache-first while leaving cross-origin logo requests untouched.
- On mobile (`<= 860px`), when the `Mark Entry` tab hides `.register-area`, `captureRegisterCanvas` temporarily mounts the card offscreen at `760px` width during PNG/PDF/Share capture and restores inline styles inside `finally`.

---

© 2026 [Crystal Studio Labs](https://github.com/Crystal-Studio-Labs).
