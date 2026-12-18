(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  const uni = (root.UniRoll = root.UniRoll || {});
  uni.config = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const MAX_ROLL_SPAN = 500;
  const STUDIO_THEMES = Object.freeze([
    Object.freeze({ id: 'light', label: 'White', isDark: false, themeColor: '#f8fafc' }),
    Object.freeze({ id: 'dark', label: 'Black', isDark: true, themeColor: '#0a0a0a' }),
  ]);
  const VALID_THEMES = new Set(['auto', 'light', 'dark']);
  const LEGACY_LIGHT_THEMES = new Set(['paper', 'white', 'light']);
  const LEGACY_DARK_THEMES = new Set(['midnight', 'nordic', 'obsidian', 'forest', 'tokyo', 'black', 'dark']);
  const VALID_GROUP_SIZES = new Set([4, 5, 10]);

  const DEFAULT_BRANDING = Object.freeze({
    institutionName: 'UniRoll',
    department: 'Daily Attendance',
    logoUrl: '',
    accentColor: '#ea580c',
    theme: 'auto',
    exportLightCard: true,
  });

  const DEFAULT_PRESET = Object.freeze({
    id: 'preset-default',
    name: 'Default Class',
    section: 'C',
    subject: '',
    faculty: '',
    period: '',
    startRoll: 1,
    endRoll: 52,
    prefix: '',
    zeroPad: 0,
    excludedRolls: '',
    groupSize: 4,
    showNames: false,
    rosterText: '',
  });

  const ACCENT_PRESETS = Object.freeze([
    Object.freeze({ name: 'Studio Orange', hex: '#ea580c' }),
    Object.freeze({ name: 'Emerald', hex: '#176b5a' }),
    Object.freeze({ name: 'Royal Blue', hex: '#1d4ed8' }),
    Object.freeze({ name: 'Crimson', hex: '#9f1239' }),
    Object.freeze({ name: 'Indigo', hex: '#4338ca' }),
    Object.freeze({ name: 'Slate', hex: '#334155' }),
  ]);

  function isPlainObject(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  }

  function parseFiniteInt(value, fallback) {
    if (typeof value === 'number') {
      return Number.isFinite(value) ? Math.trunc(value) : fallback;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return fallback;
      const parsed = Number(trimmed);
      return Number.isFinite(parsed) ? Math.trunc(parsed) : fallback;
    }
    return fallback;
  }

  /**
   * Validates an external institution logo URL, allowing only empty or http/https URLs.
   * @param {unknown} raw
   * @returns {{ valid: boolean, url: string, reason: string }}
   */
  function isValidLogoUrl(raw) {
    if (raw === undefined || raw === null) {
      return { valid: true, url: '', reason: '' };
    }
    if (typeof raw !== 'string') {
      return { valid: false, url: '', reason: 'Logo URL must be a text link.' };
    }
    const trimmed = raw.trim();
    if (!trimmed) {
      return { valid: true, url: '', reason: '' };
    }
    if (/[\u0000-\u001F\u007F]/.test(trimmed)) {
      return { valid: false, url: '', reason: 'Logo URL contains invalid characters.' };
    }
    let parsed;
    try {
      parsed = new URL(trimmed);
    } catch {
      return { valid: false, url: '', reason: 'Enter a full https:// or http:// image URL.' };
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { valid: false, url: '', reason: 'Only http:// and https:// image links are allowed.' };
    }
    if (!parsed.hostname) {
      return { valid: false, url: '', reason: 'Logo URL must include a valid host name.' };
    }
    return { valid: true, url: parsed.href, reason: '' };
  }

  /**
   * Returns a cleaned http/https logo URL or an empty string if invalid/empty.
   * @param {unknown} raw
   * @returns {string}
   */
  function sanitizeLogoUrl(raw) {
    const result = isValidLogoUrl(raw);
    return result.valid ? result.url : '';
  }

  function channelToHex(value) {
    return Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0');
  }

  function mixRgb(r1, g1, b1, r2, g2, b2, weight2) {
    const weight1 = 1 - weight2;
    return `#${channelToHex(r1 * weight1 + r2 * weight2)}${channelToHex(g1 * weight1 + g2 * weight2)}${channelToHex(b1 * weight1 + b2 * weight2)}`;
  }

  function relativeLuminance(r, g, b) {
    const linearize = (channel) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
  }

  function contrastRatio(lum1, lum2) {
    const lighter = Math.max(lum1, lum2);
    const darker = Math.min(lum1, lum2);
    return (lighter + 0.05) / (darker + 0.05);
  }

  /**
   * Validates a #RRGGBB accent hex (falling back to #176b5a) and derives UI tokens.
   * @param {unknown} hex
   * @returns {{ accent: string, accentHover: string, accentSoft: string, accentSoftDark: string, accentTextDark: string, accentInk: string, isValid: boolean }}
   */
  function computeAccentTokens(hex) {
    const candidate = typeof hex === 'string' ? hex.trim() : '';
    const isValid = /^#[0-9a-f]{6}$/i.test(candidate);
    const accent = (isValid ? candidate : DEFAULT_BRANDING.accentColor).toLowerCase();

    const r = parseInt(accent.slice(1, 3), 16);
    const g = parseInt(accent.slice(3, 5), 16);
    const b = parseInt(accent.slice(5, 7), 16);

    const lum = relativeLuminance(r, g, b);
    const darkInkLum = relativeLuminance(17, 24, 23); // #111817
    const whiteContrast = contrastRatio(1, lum);
    const darkContrast = contrastRatio(lum, darkInkLum);
    const accentInk = whiteContrast >= darkContrast ? '#ffffff' : '#111817';

    // Very dark accents lighten slightly on hover so hover state remains perceptible.
    const accentHover = lum < 0.03
      ? mixRgb(r, g, b, 255, 255, 255, 0.16)
      : mixRgb(r, g, b, 0, 0, 0, 0.18);

    const accentSoft = mixRgb(r, g, b, 255, 255, 255, 0.88);
    const accentSoftDark = mixRgb(r, g, b, 18, 20, 22, 0.78);
    const accentTextDark = mixRgb(r, g, b, 244, 247, 250, 0.52);

    return {
      accent,
      accentHover,
      accentSoft,
      accentSoftDark,
      accentTextDark,
      accentSelection: `rgba(${r}, ${g}, ${b}, 0.16)`,
      accentInk,
      isValid,
    };
  }

  /**
   * Normalizes and clamps institution branding settings safely.
   * @param {unknown} raw
   * @returns {{ institutionName: string, department: string, logoUrl: string, accentColor: string, theme: 'auto'|'light'|'dark', exportLightCard: boolean }}
   */
  function sanitizeBranding(raw) {
    const src = isPlainObject(raw) ? raw : {};

    const institutionName = typeof src.institutionName === 'string' && src.institutionName.trim()
      ? src.institutionName.trim().slice(0, 100)
      : DEFAULT_BRANDING.institutionName;

    let department = DEFAULT_BRANDING.department;
    if (typeof src.department === 'string') {
      department = src.department.trim().slice(0, 100);
    }

    const logoUrl = sanitizeLogoUrl(src.logoUrl);
    const accentColor = computeAccentTokens(src.accentColor).accent;
    const rawTheme = typeof src.theme === 'string' ? src.theme.trim().toLowerCase() : '';
    let theme = DEFAULT_BRANDING.theme;
    if (rawTheme === 'auto') {
      theme = 'auto';
    } else if (LEGACY_LIGHT_THEMES.has(rawTheme)) {
      theme = 'light';
    } else if (LEGACY_DARK_THEMES.has(rawTheme)) {
      theme = 'dark';
    } else if (VALID_THEMES.has(rawTheme)) {
      theme = rawTheme;
    }
    const exportLightCard = typeof src.exportLightCard === 'boolean'
      ? src.exportLightCard
      : DEFAULT_BRANDING.exportLightCard;

    return {
      institutionName,
      department,
      logoUrl,
      accentColor,
      theme,
      exportLightCard,
    };
  }

  /**
   * Normalizes and clamps class preset settings safely.
   * @param {unknown} raw
   * @returns {{ id: string, name: string, section: string, subject: string, faculty: string, period: string, startRoll: number, endRoll: number, prefix: string, zeroPad: number, excludedRolls: string, groupSize: number|'auto', showNames: boolean, rosterText: string }}
   */
  function sanitizePreset(raw) {
    const src = isPlainObject(raw) ? raw : {};

    const id = typeof src.id === 'string' && src.id.trim()
      ? src.id.trim().slice(0, 64)
      : DEFAULT_PRESET.id;

    const name = typeof src.name === 'string' && src.name.trim()
      ? src.name.trim().slice(0, 80)
      : DEFAULT_PRESET.name;

    let section = DEFAULT_PRESET.section;
    if (typeof src.section === 'string') {
      section = src.section.trim().slice(0, 40);
    }

    const subject = typeof src.subject === 'string' ? src.subject.trim().slice(0, 100) : '';
    const faculty = typeof src.faculty === 'string' ? src.faculty.trim().slice(0, 100) : '';
    const period = typeof src.period === 'string' ? src.period.trim().slice(0, 60) : '';

    const startRoll = Math.max(0, parseFiniteInt(src.startRoll, DEFAULT_PRESET.startRoll));
    let endRoll = parseFiniteInt(src.endRoll, Math.max(startRoll, DEFAULT_PRESET.endRoll));
    if (endRoll < startRoll) {
      endRoll = startRoll;
    }
    if (endRoll - startRoll + 1 > MAX_ROLL_SPAN) {
      endRoll = startRoll + MAX_ROLL_SPAN - 1;
    }

    const prefix = typeof src.prefix === 'string' ? src.prefix.trim().slice(0, 20) : '';
    const zeroPad = Math.max(0, Math.min(6, parseFiniteInt(src.zeroPad, DEFAULT_PRESET.zeroPad)));
    const excludedRolls = typeof src.excludedRolls === 'string' ? src.excludedRolls.trim().slice(0, 500) : '';

    let groupSize = DEFAULT_PRESET.groupSize;
    if (typeof src.groupSize === 'string' && src.groupSize.trim().toLowerCase() === 'auto') {
      groupSize = 'auto';
    } else {
      const numericGroup = parseFiniteInt(src.groupSize, DEFAULT_PRESET.groupSize);
      if (VALID_GROUP_SIZES.has(numericGroup)) {
        groupSize = numericGroup;
      }
    }

    const showNames = src.showNames === true || src.showNames === 'true';
    const rosterText = typeof src.rosterText === 'string'
      ? src.rosterText.replace(/\r\n?/g, '\n').slice(0, 50000)
      : '';

    return {
      id,
      name,
      section,
      subject,
      faculty,
      period,
      startRoll,
      endRoll,
      prefix,
      zeroPad,
      excludedRolls,
      groupSize,
      showNames,
      rosterText,
    };
  }

  function encodeUtf8Base64Url(text) {
    const bytes = new TextEncoder().encode(text);
    if (typeof btoa === 'function') {
      let binary = '';
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
      }
      return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    return Buffer.from(bytes).toString('base64url');
  }

  function decodeUtf8Base64Url(token) {
    const cleaned = token.trim();
    if (!cleaned || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(cleaned)) {
      return null;
    }
    const base64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    try {
      let bytes;
      if (typeof atob === 'function') {
        const binary = atob(padded);
        bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
          bytes[i] = binary.charCodeAt(i);
        }
      } else {
        bytes = new Uint8Array(Buffer.from(padded, 'base64'));
      }
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch {
      return null;
    }
  }

  function diffFromDefaults(valueObj, defaultsObj) {
    const out = {};
    for (const key of Object.keys(defaultsObj)) {
      if (valueObj[key] !== defaultsObj[key]) {
        out[key] = valueObj[key];
      }
    }
    return out;
  }

  /**
   * Encodes sanitized branding and preset settings into a compact UTF-8-safe base64url token.
   * @param {unknown} branding
   * @param {unknown} preset
   * @returns {string}
   */
  function encodeShareConfig(branding, preset) {
    const cleanBranding = sanitizeBranding(branding);
    const cleanPreset = sanitizePreset(preset);

    const compactBranding = diffFromDefaults(cleanBranding, DEFAULT_BRANDING);
    const compactPreset = diffFromDefaults(cleanPreset, DEFAULT_PRESET);

    const payload = { v: 2 };
    if (Object.keys(compactBranding).length > 0) {
      payload.b = compactBranding;
    }
    if (Object.keys(compactPreset).length > 0) {
      payload.p = compactPreset;
    }
    return encodeUtf8Base64Url(JSON.stringify(payload));
  }

  function extractTokenFromInput(encodedOrQuery) {
    if (typeof encodedOrQuery !== 'string') return '';
    const trimmed = encodedOrQuery.trim();
    if (!trimmed) return '';

    if (/^https?:\/\//i.test(trimmed)) {
      try {
        const url = new URL(trimmed);
        return url.searchParams.get('cfg')
          || new URLSearchParams(url.hash.replace(/^#/, '')).get('cfg')
          || '';
      } catch {
        return '';
      }
    }

    if (/^[?#]/.test(trimmed) || /(?:^|&)cfg=/.test(trimmed)) {
      const params = new URLSearchParams(trimmed.replace(/^[?#]/, ''));
      return params.get('cfg') || '';
    }

    return trimmed;
  }

  /**
   * Decodes a share token, query string (?cfg=...), or hash (#cfg=...) into sanitized branding and preset.
   * @param {unknown} encodedOrQuery
   * @returns {{ branding: ReturnType<typeof sanitizeBranding>, preset: ReturnType<typeof sanitizePreset> } | null}
   */
  function decodeShareConfig(encodedOrQuery) {
    const token = extractTokenFromInput(encodedOrQuery);
    if (!token) return null;

    const jsonText = decodeUtf8Base64Url(token);
    if (!jsonText) return null;

    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      return null;
    }

    if (!isPlainObject(parsed)) {
      return null;
    }

    const hasKnownShape = parsed.v !== undefined
      || isPlainObject(parsed.b)
      || isPlainObject(parsed.p)
      || isPlainObject(parsed.branding)
      || isPlainObject(parsed.preset);

    if (!hasKnownShape) {
      return null;
    }

    const rawBranding = parsed.b !== undefined ? parsed.b : parsed.branding;
    const rawPreset = parsed.p !== undefined ? parsed.p : parsed.preset;

    if (rawBranding !== undefined && !isPlainObject(rawBranding)) {
      return null;
    }
    if (rawPreset !== undefined && !isPlainObject(rawPreset)) {
      return null;
    }

    return {
      branding: sanitizeBranding(rawBranding),
      preset: sanitizePreset(rawPreset),
    };
  }

  return {
    MAX_ROLL_SPAN,
    STUDIO_THEMES,
    DEFAULT_BRANDING,
    DEFAULT_PRESET,
    ACCENT_PRESETS,
    isValidLogoUrl,
    sanitizeLogoUrl,
    computeAccentTokens,
    sanitizeBranding,
    sanitizePreset,
    encodeShareConfig,
    decodeShareConfig,
  };
});
