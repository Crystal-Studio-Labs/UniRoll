const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const config = require('../js/config.js');

test('config exposes UMD attachment on globalThis.UniRoll.config', () => {
  assert.equal(globalThis.UniRoll.config, config);
  assert.equal(config.DEFAULT_BRANDING.institutionName, 'UniRoll');
  assert.deepEqual(config.STUDIO_THEMES.map((t) => t.id), ['light', 'dark']);
  assert.equal(config.DEFAULT_PRESET.endRoll, 52);
  assert.equal(config.ACCENT_PRESETS.length, 6);
  assert.deepEqual(
    config.ACCENT_PRESETS.map((p) => p.hex),
    ['#ea580c', '#176b5a', '#1d4ed8', '#9f1239', '#4338ca', '#334155'],
  );
});

test('isValidLogoUrl and sanitizeLogoUrl strictly allow only empty or http/https URLs', () => {
  assert.deepEqual(config.isValidLogoUrl(''), { valid: true, url: '', reason: '' });
  assert.deepEqual(config.isValidLogoUrl('   '), { valid: true, url: '', reason: '' });
  assert.deepEqual(config.isValidLogoUrl(null), { valid: true, url: '', reason: '' });

  const httpsRes = config.isValidLogoUrl('  https://college.edu/assets/logo.png?v=2  ');
  assert.equal(httpsRes.valid, true);
  assert.equal(httpsRes.url, 'https://college.edu/assets/logo.png?v=2');

  const httpRes = config.isValidLogoUrl('http://intranet.local/crest.jpg');
  assert.equal(httpRes.valid, true);
  assert.equal(httpRes.url, 'http://intranet.local/crest.jpg');

  const rejected = [
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    'java\tscript:alert(1)',
    'data:image/png;base64,iVBORw0KGgo=',
    'data:image/svg+xml,<svg></svg>',
    'blob:https://example.com/uuid',
    'file:///etc/passwd',
    'ftp://files.example.com/logo.png',
    '/assets/logo.png',
    './logo.png',
    'logo.png',
    '//cdn.example.com/logo.png',
    12345,
  ];

  for (const input of rejected) {
    const res = config.isValidLogoUrl(input);
    assert.equal(res.valid, false, `Expected rejection for ${String(input)}`);
    assert.equal(res.url, '');
    assert.ok(res.reason.length > 0);
    assert.equal(config.sanitizeLogoUrl(input), '');
  }
});

test('computeAccentTokens validates #RRGGBB hex and selects accessible ink contrast', () => {
  const emerald = config.computeAccentTokens('#176B5A');
  assert.equal(emerald.isValid, true);
  assert.equal(emerald.accent, '#176b5a');
  assert.equal(emerald.accentInk, '#ffffff');
  assert.match(emerald.accentHover, /^#[0-9a-f]{6}$/);
  assert.match(emerald.accentSoft, /^#[0-9a-f]{6}$/);
  assert.match(emerald.accentSoftDark, /^#[0-9a-f]{6}$/);
  assert.match(emerald.accentTextDark, /^#[0-9a-f]{6}$/);

  const brightYellow = config.computeAccentTokens('#facc15');
  assert.equal(brightYellow.isValid, true);
  assert.equal(brightYellow.accentInk, '#111817');

  const darkAccent = config.computeAccentTokens('#000000');
  assert.equal(darkAccent.isValid, true);
  assert.equal(darkAccent.accentInk, '#ffffff');
  assert.notEqual(darkAccent.accentHover, '#000000');

  for (const bad of ['176b5a', '#abc', 'rgb(0,0,0)', '', null, undefined]) {
    const fallback = config.computeAccentTokens(bad);
    assert.equal(fallback.isValid, false);
    assert.equal(fallback.accent, '#ea580c');
  }
});

test('sanitizeBranding enforces safe defaults, trims strings, and blocks unsafe logo URLs', () => {
  assert.deepEqual(config.sanitizeBranding(null), config.DEFAULT_BRANDING);

  const sanitized = config.sanitizeBranding({
    institutionName: '  Srusti Academy  ',
    department: '',
    logoUrl: 'javascript:alert(1)',
    accentColor: 'not-a-color',
    theme: 'sepia',
    exportLightCard: false,
  });

  assert.deepEqual(sanitized, {
    institutionName: 'Srusti Academy',
    department: '',
    logoUrl: '',
    accentColor: '#ea580c',
    theme: 'auto',
    exportLightCard: false,
  });
});

test('sanitizePreset clamps roll ranges, zeroPad, and groupSize safely', () => {
  const clamped = config.sanitizePreset({
    id: '  cs-a  ',
    name: '  CS Section A ',
    section: ' A ',
    subject: ' Algorithms ',
    faculty: ' Dr. Rao ',
    period: ' P1 ',
    startRoll: -10,
    endRoll: 999,
    prefix: ' 24CSE ',
    zeroPad: 15,
    excludedRolls: ' 13, 27-29 ',
    groupSize: '5',
    showNames: true,
    rosterText: '1, Alice\r\n2, Bob',
  });

  assert.deepEqual(clamped, {
    id: 'cs-a',
    name: 'CS Section A',
    section: 'A',
    subject: 'Algorithms',
    faculty: 'Dr. Rao',
    period: 'P1',
    startRoll: 0,
    endRoll: 499,
    prefix: '24CSE',
    zeroPad: 6,
    excludedRolls: '13, 27-29',
    groupSize: 5,
    showNames: true,
    rosterText: '1, Alice\n2, Bob',
  });

  // Ensure endRoll >= startRoll and empty strings don't coerce to 0.
  const ordered = config.sanitizePreset({ startRoll: 50, endRoll: 10, groupSize: 'AUTO', zeroPad: -3 });
  assert.equal(ordered.startRoll, 50);
  assert.equal(ordered.endRoll, 50);
  assert.equal(ordered.groupSize, 'auto');
  assert.equal(ordered.zeroPad, 0);

  const emptyNumeric = config.sanitizePreset({ startRoll: '', endRoll: '', groupSize: 7 });
  assert.equal(emptyNumeric.startRoll, 1);
  assert.equal(emptyNumeric.endRoll, 52);
  assert.equal(emptyNumeric.groupSize, 4);
});

test('encodeShareConfig and decodeShareConfig roundtrip UTF-8 safely and sanitize hostile payloads', () => {
  const branding = {
    institutionName: 'सृष्टि इंजीनियरिंग कॉलेज 🎓',
    department: 'Computer Science & Engg.',
    logoUrl: 'https://example.edu/crest.png',
    accentColor: '#1d4ed8',
    theme: 'dark',
    exportLightCard: false,
  };
  const preset = {
    id: 'preset-cse-24',
    name: '2nd Year CSE',
    section: 'B',
    subject: 'Operating Systems',
    faculty: 'Prof. Sen',
    period: '09:30 AM',
    startRoll: 1,
    endRoll: 65,
    prefix: '24CSE',
    zeroPad: 2,
    excludedRolls: '13, 44-45',
    groupSize: 5,
    showNames: true,
    rosterText: '24CSE01, Aarav\n24CSE02, Diya',
  };

  const token = config.encodeShareConfig(branding, preset);
  assert.match(token, /^[A-Za-z0-9_-]+$/);

  const defaultToken = config.encodeShareConfig(config.DEFAULT_BRANDING, config.DEFAULT_PRESET);
  assert.ok(defaultToken.length < 24, `Expected compact token for defaults, got length ${defaultToken.length}`);

  for (const input of [token, `?cfg=${token}`, `#cfg=${token}`, `https://uniroll.app/?x=1&cfg=${token}`]) {
    const decoded = config.decodeShareConfig(input);
    assert.deepEqual(decoded, { branding, preset });
  }

  // Hostile payload with javascript: URL and oversized roll span must be neutralized.
  const hostilePayload = Buffer.from(JSON.stringify({
    v: 2,
    b: { institutionName: 'Evil School', logoUrl: 'javascript:alert(1)' },
    p: { startRoll: 1, endRoll: 5000, zeroPad: 99 },
  }), 'utf8').toString('base64url');

  const safeDecoded = config.decodeShareConfig(`?cfg=${hostilePayload}`);
  assert.equal(safeDecoded.branding.institutionName, 'Evil School');
  assert.equal(safeDecoded.branding.logoUrl, '');
  assert.equal(safeDecoded.preset.endRoll, 500);
  assert.equal(safeDecoded.preset.zeroPad, 6);

  // Invalid share inputs return null.
  for (const invalid of ['', null, undefined, '!!!invalid!!!', '?other=1', Buffer.from('[1,2,3]').toString('base64url'), Buffer.from('{"hello":"world"}').toString('base64url')]) {
    assert.equal(config.decodeShareConfig(invalid), null);
  }
});

test('browser-like <script defer> execution works cleanly without CommonJS or Buffer', () => {
  const storeMap = new Map();
  const sandbox = {
    TextEncoder,
    TextDecoder,
    URL,
    URLSearchParams,
    btoa,
    atob,
    Intl,
    Math,
    Date,
    Set,
    Map,
    JSON,
    Object,
    Array,
    Number,
    String,
    Boolean,
    RegExp,
    localStorage: {
      getItem: (k) => (storeMap.has(k) ? storeMap.get(k) : null),
      setItem: (k, v) => storeMap.set(k, String(v)),
    },
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  for (const rel of ['../js/config.js', '../js/parser.js', '../js/storage.js']) {
    const code = fs.readFileSync(path.join(__dirname, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }

  const uni = sandbox.UniRoll;
  assert.ok(uni && uni.config && uni.parser && uni.storage);

  const token = uni.config.encodeShareConfig({ institutionName: 'Browser Test 🏫' }, { section: 'A', prefix: '24CS', zeroPad: 2 });
  const decoded = uni.config.decodeShareConfig(`?cfg=${token}`);
  assert.equal(decoded.branding.institutionName, 'Browser Test 🏫');

  const roster = uni.parser.buildRoster(decoded.preset);
  const parsed = uni.parser.parseRollInput('24CS01-24CS03', roster);
  assert.equal(parsed.presentCount, 3);

  const store = uni.storage.createStore();
  const st = store.loadState();
  assert.equal(store.saveState(st).ok, true);
});

