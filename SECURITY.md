<div align="center">

<img src="assets/icons/icon.svg" alt="UniRoll Logo" width="84" height="84" />

# Security Policy

**Local-First Isolation • Link-Only Branding Safety • Zero Server Telemetry**

[![License](https://img.shields.io/badge/License-MIT-176b5a?style=for-the-badge)](LICENSE)
[![Security Contact](https://img.shields.io/badge/Report%20Vulnerability-connect.crystalstudio%40gmail.com-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:connect.crystalstudio@gmail.com)

</div>

---

## Supported Versions

Active security updates are provided for the current stable release branch:

| Version | Status | Coverage |
| :---: | :--- | :--- |
| **v1.0.x** | Active Support | Input sanitization, URL validation, PWA cache & dependency integrity |
| **< v1.0.0** | Unsupported | End of life |

---

## Reporting a Vulnerability

If you discover a security vulnerability in **UniRoll**, please report it responsibly:

1. **Do not** disclose the issue publicly in GitHub issues, pull requests, or social media before a fix is available.
2. Email a reproducible report to **[connect.crystalstudio@gmail.com](mailto:connect.crystalstudio@gmail.com)** including:
   - Affected file or module (`js/config.js`, `js/parser.js`, `js/branding.js`, `js/export.js`, `sw.js`, etc.)
   - Reproduction steps or a minimal proof of concept
   - Assessed impact (e.g., DOM XSS, unsafe URL scheme bypass, CSV formula injection, share-link injection)

---

## Security Architecture & Defenses

### 1. Local-First Data Isolation
- **Zero Backend Storage**: Crystal Studio Labs does not collect, transmit, or store attendance registers, student rosters, or institution presets on any server. Everything remains strictly inside browser `localStorage` (`uniroll_register_v2`) and user-exported files.
- **No File Upload Surface**: Institution logos are strictly link-based (`http://` / `https://` URLs). UniRoll contains zero `<input type="file">` upload handlers.

### 2. Link-Only Logo URL & CORS Isolation
- **Strict Protocol Allowlist (`js/config.js`)**: `isValidLogoUrl` and `sanitizeLogoUrl` parse input via `new URL(...)` and allow **only** `http:` and `https:` schemes, rejecting `javascript:`, `data:`, `blob:`, `file:`, relative paths, and ASCII control characters.
- **Referrer & Credential Isolation (`js/branding.js`)**: Linked logos load with `referrerPolicy="no-referrer"`, and CORS export probes run with `credentials: 'omit'` and an explicit `5s` timeout.
- **Safe Canvas Capture (`js/export.js`)**: `html2canvas` runs with `allowTaint: false`; if a remote logo host blocks CORS, canvas exports swap in a locally generated XML-escaped SVG monogram so `canvas.toDataURL` never leaks or fails with tainted-canvas exceptions.

### 3. Input, DOM & Share-Link Sanitization
- **Zero Untrusted `innerHTML` Interpolation**: Dynamic institution names, department subtitles, student names, remarks, and history cards render strictly via `textContent` and `createElement`.
- **Shareable Config Hardening (`?cfg=`)**: `decodeShareConfig` validates decoded Base64URL payloads and runs every field through `sanitizeBranding` and `sanitizePreset`, clamping roll spans (`<= 500`), `zeroPad` (`0..6`), `groupSize`, hex accent colors, and logo URLs.
- **Backup JSON Validation (`js/storage.js`)**: `importBackupJson` validates schema shapes and re-sanitizes all restored presets, branding fields, and history records.

### 4. Offline Bundled Dependencies & Transport Headers
- **Zero Runtime CDN Reliance**: `html2canvas@1.4.1`, `jsPDF@2.5.1`, and `Manrope` / `DM Mono` fonts are vendored locally inside `vendor/` and `assets/fonts/` and precached by `sw.js`.
- **HTTP Security Headers (`netlify.toml` & `vercel.json`)**: Configures `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, restrictive `Permissions-Policy`, and `no-cache` headers on `/sw.js`.

---

<div align="center">
  <p><strong>© 2026 <a href="https://github.com/Crystal-Studio-Labs">Crystal Studio Labs</a></strong></p>
  <p>
    <a href="README.md">README</a> •
    <a href="ARCHITECTURE.md">Architecture</a> •
    <a href="CONTRIBUTING.md">Contributing</a> •
    <a href="LICENSE">MIT License</a>
  </p>
</div>
