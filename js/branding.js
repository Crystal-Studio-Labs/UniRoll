(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.UniRoll = root.UniRoll || {};
  root.UniRoll.branding = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const DEFAULT_ACCENT = '#ea580c';
  const CORS_TIMEOUT_MS = 5000;
  const IGNORED_INITIAL_WORDS = new Set(['of', 'and', 'for', 'the', 'in', 'at', 'on', 'to']);

  const STUDIO_THEMES = [
    { id: 'paper', label: 'Paper Light', isDark: false, themeColor: '#f8fafc' },
    { id: 'midnight', label: 'Midnight Dark', isDark: true, themeColor: '#1a1a1a' },
    { id: 'nordic', label: 'Nordic Slate', isDark: true, themeColor: '#1e293b' },
    { id: 'obsidian', label: 'Obsidian AMOLED', isDark: true, themeColor: '#0a0a0d' },
    { id: 'forest', label: 'Forest Pine', isDark: true, themeColor: '#10241d' },
    { id: 'tokyo', label: 'Tokyo Dusk', isDark: true, themeColor: '#1d1e29' },
  ];
  const STUDIO_THEME_MAP = new Map(STUDIO_THEMES.map((t) => [t.id, t]));

  function getConfigModule() {
    if (root.UniRoll && root.UniRoll.config) return root.UniRoll.config;
    if (typeof require === 'function') {
      try {
        return require('./config.js');
      } catch (_) {
        return null;
      }
    }
    return null;
  }

  function fallbackSanitizeLogoUrl(raw) {
    const trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.href;
      }
    } catch (_) {
      return '';
    }
    return '';
  }

  function fallbackComputeAccentTokens(hex) {
    const match = /^#([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    const clean = match ? `#${match[1].toLowerCase()}` : DEFAULT_ACCENT;
    const r = parseInt(clean.slice(1, 3), 16);
    const g = parseInt(clean.slice(3, 5), 16);
    const b = parseInt(clean.slice(5, 7), 16);
    const darken = (v) => Math.max(0, Math.round(v * 0.82)).toString(16).padStart(2, '0');
    const mixWith = (v, target, ratio) => Math.round(v + (target - v) * ratio).toString(16).padStart(2, '0');
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return {
      accent: clean,
      accentHover: `#${darken(r)}${darken(g)}${darken(b)}`,
      accentSoft: `#${mixWith(r, 255, 0.88)}${mixWith(g, 255, 0.88)}${mixWith(b, 255, 0.88)}`,
      accentSoftDark: `rgba(${r}, ${g}, ${b}, 0.22)`,
      accentTextDark: `#${mixWith(r, 244, 0.52)}${mixWith(g, 247, 0.52)}${mixWith(b, 250, 0.52)}`,
      accentSelection: `rgba(${r}, ${g}, ${b}, 0.16)`,
      accentInk: luminance > 0.62 ? '#0f172a' : '#ffffff',
      isValid: Boolean(match),
    };
  }

  function sanitizeLogoUrl(raw) {
    const cfg = getConfigModule();
    if (cfg && typeof cfg.sanitizeLogoUrl === 'function') {
      return cfg.sanitizeLogoUrl(raw);
    }
    return fallbackSanitizeLogoUrl(raw);
  }

  function computeAccentTokens(hex) {
    const cfg = getConfigModule();
    if (cfg && typeof cfg.computeAccentTokens === 'function') {
      return cfg.computeAccentTokens(hex);
    }
    return fallbackComputeAccentTokens(hex);
  }

  function escapeXml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Extracts 1-2 uppercase initials from an institution or brand name.
   * @param {string} name
   * @returns {string}
   */
  function getInitials(name) {
    const clean = String(name || '').trim();
    if (!clean) return 'UR';

    const rawWords = clean.split(/[\s\-_./,]+/).filter(Boolean);
    const words = rawWords
      .map((w) => w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ''))
      .filter(Boolean);

    if (words.length === 0) return 'UR';
    if (words.length === 1) {
      const firstChar = Array.from(words[0])[0];
      return firstChar ? firstChar.toUpperCase() : 'UR';
    }

    const significant = words.filter((w) => !IGNORED_INITIAL_WORDS.has(w.toLowerCase()));
    const picked = significant.length >= 2 ? significant : words;
    const c1 = Array.from(picked[0])[0] || '';
    const c2 = Array.from(picked[1])[0] || '';
    const initials = `${c1}${c2}`.toUpperCase();
    return initials || 'UR';
  }

  /**
   * Builds a clean inline SVG data URL monogram for an institution.
   * @param {string} name
   * @param {string} accentColor
   * @returns {string}
   */
  function buildMonogramDataUrl(name, accentColor) {
    const tokens = computeAccentTokens(accentColor);
    const initials = escapeXml(getInitials(name));
    const fontSize = initials.length > 1 ? 30 : 34;
    const svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">',
      `<rect width="80" height="80" rx="18" fill="${escapeXml(tokens.accent)}"/>`,
      '<rect x="3" y="3" width="74" height="74" rx="15" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>',
      `<text x="40" y="42" text-anchor="middle" dominant-baseline="central" fill="${escapeXml(tokens.accentInk)}" font-family="Manrope, system-ui, -apple-system, sans-serif" font-size="${fontSize}" font-weight="800" letter-spacing="0.02em">${initials}</text>`,
      '</svg>',
    ].join('');
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function resolveStudioThemeId(preference, rootObj) {
    if (preference === 'light') return 'paper';
    if (preference === 'dark') return 'midnight';
    if (STUDIO_THEME_MAP.has(preference)) return preference;
    const prefersDark = Boolean(rootObj.matchMedia && rootObj.matchMedia('(prefers-color-scheme: dark)').matches);
    return prefersDark ? 'midnight' : 'paper';
  }

  /**
   * Resolves theme ('auto' | InkMD studio themes), updates DOM attributes, CSS accent vars, and meta theme-color.
   * @param {{ theme?: string, accentColor?: string }} branding
   * @returns {{ theme: string, isDark: boolean, tokens: object }}
   */
  function applyThemeAndAccent(branding = {}) {
    const doc = root.document;
    const preference = branding && typeof branding.theme === 'string' ? branding.theme.trim() : 'auto';
    const resolvedTheme = resolveStudioThemeId(preference, root);
    const meta = STUDIO_THEME_MAP.get(resolvedTheme) || STUDIO_THEMES[0];
    const isDark = meta.isDark;

    const tokens = computeAccentTokens(branding ? branding.accentColor : DEFAULT_ACCENT);

    if (doc && doc.documentElement) {
      const el = doc.documentElement;
      el.dataset.theme = resolvedTheme;
      el.dataset.colorScheme = isDark ? 'dark' : 'light';
      el.style.setProperty('--accent', tokens.accent);
      el.style.setProperty('--accent-hover', tokens.accentHover);
      el.style.setProperty('--accent-soft', isDark ? tokens.accentSoftDark : tokens.accentSoft);
      el.style.setProperty('--accent-soft-light', tokens.accentSoft);
      el.style.setProperty('--accent-soft-dark', tokens.accentSoftDark);
      el.style.setProperty('--accent-text-dark', tokens.accentTextDark || '#fb923c');
      el.style.setProperty('--accent-text', isDark ? (tokens.accentTextDark || '#fb923c') : tokens.accent);
      el.style.setProperty('--selection', tokens.accentSelection || 'rgba(234, 88, 12, 0.16)');
      el.style.setProperty('--accent-ink', tokens.accentInk);

      const themeMeta = doc.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', meta.themeColor);
      }
    }

    return { theme: resolvedTheme, isDark, tokens };
  }

  function normalizeImgElements(imgElements) {
    if (!imgElements) return [];
    if (Array.isArray(imgElements)) return imgElements.filter(Boolean);
    if (typeof imgElements.length === 'number' && typeof imgElements !== 'string') {
      return Array.from(imgElements).filter(Boolean);
    }
    return [imgElements];
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      if (typeof FileReader !== 'function') {
        reject(new Error('FileReader unavailable'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('Failed to read image blob'));
      reader.readAsDataURL(blob);
    });
  }

  async function probeCorsDataUrl(url, signal) {
    if (typeof fetch !== 'function') {
      throw new Error('fetch unavailable');
    }
    const response = await fetch(url, {
      mode: 'cors',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const contentType = (response.headers && response.headers.get('content-type')) || '';
    if (contentType && !contentType.toLowerCase().startsWith('image/')) {
      throw new Error('Response is not an image');
    }
    const blob = await response.blob();
    if (!blob || blob.size === 0) {
      throw new Error('Empty image response');
    }
    return blobToDataUrl(blob);
  }

  /**
   * Link-only college logo manager: renders external URL visually without upload,
   * probes CORS exportability for PNG/PDF capture, and supplies monogram fallback.
   * @param {{ onStatusChange?: (state: object) => void }} options
   */
  function createLogoManager(options = {}) {
    const onStatusChange = typeof options.onStatusChange === 'function' ? options.onStatusChange : null;

    let currentRequestId = 0;
    let activeController = null;
    let state = {
      status: 'none',
      url: '',
      exportDataUrl: '',
      monogramDataUrl: buildMonogramDataUrl('', DEFAULT_ACCENT),
      message: '',
    };

    function getState() {
      return { ...state };
    }

    function notify() {
      if (onStatusChange) {
        onStatusChange(getState());
      }
    }

    function applyMonogramToElements(imgs, monogramDataUrl) {
      for (const img of imgs) {
        img.removeAttribute('crossorigin');
        img.src = monogramDataUrl;
        if (img.dataset) img.dataset.logoKind = 'monogram';
      }
    }

    function applyExternalToElements(imgs, cleanUrl) {
      for (const img of imgs) {
        img.removeAttribute('crossorigin');
        img.referrerPolicy = 'no-referrer';
        img.src = cleanUrl;
        if (img.dataset) img.dataset.logoKind = 'external';
      }
    }

    function abortInFlight() {
      if (activeController) {
        try {
          activeController.abort();
        } catch (_) {
          // Ignore abort errors on cleanup.
        }
        activeController = null;
      }
    }

    function loadLogo(rawUrl, institutionName, accentColor, imgElements) {
      const monogramDataUrl = buildMonogramDataUrl(institutionName, accentColor);
      const trimmedInput = String(rawUrl || '').trim();
      const cleanUrl = sanitizeLogoUrl(trimmedInput);
      const imgs = normalizeImgElements(imgElements);

      if (!cleanUrl) {
        currentRequestId += 1;
        abortInFlight();
        const isInvalidInput = Boolean(trimmedInput);
        state = {
          status: isInvalidInput ? 'error' : 'none',
          url: '',
          exportDataUrl: '',
          monogramDataUrl,
          message: isInvalidInput ? 'Enter a valid http:// or https:// image URL.' : '',
        };
        applyMonogramToElements(imgs, monogramDataUrl);
        notify();
        return getState();
      }

      // If the URL has not changed and already resolved cleanly, refresh monogram without re-fetching.
      if (state.url === cleanUrl && (state.status === 'cors-ready' || state.status === 'cors-blocked')) {
        state = { ...state, monogramDataUrl };
        for (const img of imgs) {
          if (img.src !== cleanUrl) {
            img.removeAttribute('crossorigin');
            img.referrerPolicy = 'no-referrer';
            img.src = cleanUrl;
            if (img.dataset) img.dataset.logoKind = 'external';
          }
        }
        notify();
        return getState();
      }

      currentRequestId += 1;
      const reqId = currentRequestId;
      abortInFlight();

      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      activeController = controller;
      const timeoutId = controller
        ? setTimeout(() => {
            try {
              controller.abort();
            } catch (_) {
              // Ignore abort cleanup error.
            }
          }, CORS_TIMEOUT_MS)
        : null;

      state = {
        status: 'loading',
        url: cleanUrl,
        exportDataUrl: '',
        monogramDataUrl,
        message: 'Checking logo and export permissions...',
      };
      notify();

      let visualStatus = 'pending'; // 'pending' | 'loaded' | 'failed'
      let corsStatus = 'pending';   // 'pending' | 'ready' | 'blocked'
      let resolvedExportDataUrl = '';

      function reconcile() {
        if (reqId !== currentRequestId) return;

        if (visualStatus === 'failed') {
          if (timeoutId) clearTimeout(timeoutId);
          abortInFlight();
          applyMonogramToElements(imgs, monogramDataUrl);
          state = {
            status: 'error',
            url: cleanUrl,
            exportDataUrl: '',
            monogramDataUrl,
            message: 'Could not load logo from this URL. Showing institution monogram instead.',
          };
          notify();
          return;
        }

        if (corsStatus === 'ready' && resolvedExportDataUrl) {
          state = {
            status: 'cors-ready',
            url: cleanUrl,
            exportDataUrl: resolvedExportDataUrl,
            monogramDataUrl,
            message: 'Logo ready for preview, Print, and PNG/PDF export.',
          };
          notify();
          return;
        }

        if (visualStatus === 'loaded' && corsStatus === 'blocked') {
          state = {
            status: 'cors-blocked',
            url: cleanUrl,
            exportDataUrl: '',
            monogramDataUrl,
            message: 'Logo visible in preview & Print; host blocks CORS so PNG/PDF export will use institution monogram',
          };
          notify();
        }
      }

      if (imgs.length > 0) {
        let settledCount = 0;
        let anySuccess = false;
        const onImgLoad = () => {
          if (reqId !== currentRequestId) return;
          anySuccess = true;
          settledCount += 1;
          visualStatus = 'loaded';
          reconcile();
        };
        const onImgError = () => {
          if (reqId !== currentRequestId) return;
          settledCount += 1;
          if (!anySuccess && settledCount >= imgs.length) {
            visualStatus = 'failed';
            reconcile();
          }
        };
        for (const img of imgs) {
          img.onload = onImgLoad;
          img.onerror = onImgError;
        }
        applyExternalToElements(imgs, cleanUrl);
      } else if (typeof root.Image === 'function') {
        const probe = new root.Image();
        probe.referrerPolicy = 'no-referrer';
        probe.onload = () => {
          if (reqId !== currentRequestId) return;
          visualStatus = 'loaded';
          reconcile();
        };
        probe.onerror = () => {
          if (reqId !== currentRequestId) return;
          visualStatus = 'failed';
          reconcile();
        };
        probe.src = cleanUrl;
      } else {
        visualStatus = 'loaded';
      }

      probeCorsDataUrl(cleanUrl, controller ? controller.signal : undefined)
        .then((dataUrl) => {
          if (timeoutId) clearTimeout(timeoutId);
          if (reqId !== currentRequestId) return;
          resolvedExportDataUrl = dataUrl;
          corsStatus = 'ready';
          reconcile();
        })
        .catch(() => {
          if (timeoutId) clearTimeout(timeoutId);
          if (reqId !== currentRequestId) return;
          corsStatus = 'blocked';
          reconcile();
        });

      return getState();
    }

    return {
      loadLogo,
      getState,
    };
  }

  return {
    STUDIO_THEMES,
    getInitials,
    buildMonogramDataUrl,
    applyThemeAndAccent,
    createLogoManager,
  };
}));
