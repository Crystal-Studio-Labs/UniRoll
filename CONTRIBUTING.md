# Contributing to UniRoll

Thank you for helping improve **UniRoll** by **[Crystal Studio Labs](https://github.com/Crystal-Studio-Labs)**.

---

## Repository Layout

| Path | Purpose |
| :--- | :--- |
| `index.html`, `styles.css` | Semantic UI shell, Light/Dark themes, mobile tabs, sticky bar & `@media print` |
| `js/config.js` | Branding/preset schemas, `http(s)` logo validation, accent tokens & `?cfg=` share links |
| `js/parser.js` | Flexible roster builder, range/prefix parser, `Present`/`Absent` mode & text summary |
| `js/storage.js` | Versioned `localStorage` persistence, v1/v2 migration, history & JSON backup/restore |
| `js/branding.js` | Link-only logo manager, CORS probe, SVG monogram fallback & theme applier |
| `js/export.js` | PNG, A4 PDF, Web Share, clipboard summary, CSV & print exporters |
| `js/pwa.js`, `sw.js` | Service Worker lifecycle, precaching, install prompt & offline detection |
| `js/splash.js` | InkMD-inspired launch splash lifecycle, reduced-motion & quick skip |
| `js/app.js` | Main DOM state & accessible modal/drawer controller |
| `vendor/`, `assets/` | Locally bundled `html2canvas`, `jsPDF`, WOFF2 fonts, SVG/PNG icons & gallery media |
| `tests/` | Automated unit test suites using Node's built-in `node:test` runner |

---

## Local Development Workflow

UniRoll uses a **zero-build static architecture** — no bundler or transpiler is required.

```bash
git clone https://github.com/Crystal-Studio-Labs/UniRoll.git
cd UniRoll
python3 -m http.server 4173
```

Open `http://localhost:4173` in your browser.

Before opening a pull request, verify syntax checks and the entire test suite:

```bash
node --test tests/*.test.js
for f in js/*.js sw.js; do node --check "$f"; done
```

---

## Contribution Guidelines

- **Keep Zero-Build & UMD Compatibility**: Modules under `js/` must preserve dual UMD exports (`globalThis.UniRoll.<module>` and CommonJS `module.exports`) so they execute seamlessly in browsers and `node --test`.
- **Link-Only Branding Rule**: Never add `<input type="file">` or local binary upload paths for college logos. Keep logo handling strictly link-based (`http://` / `https://`) with safe CORS fallback.
- **Offline First**: Any runtime dependency or font must be bundled locally under `vendor/` or `assets/` and listed in `PRECACHE_ASSETS` inside `sw.js`.
- **Tests First**: Add unit test coverage in `tests/` for parser tokens, configuration sanitization, share-link encoding, or storage migrations.
- **Safe DOM Updates**: Render user-supplied text (institution names, student names, remarks) via `textContent`, never raw `innerHTML`.
- **Licensing**: By submitting a contribution, you agree that your work is licensed under the [MIT License](LICENSE).

---

© 2026 [Crystal Studio Labs](https://github.com/Crystal-Studio-Labs).
