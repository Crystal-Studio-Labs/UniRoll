const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const splash = require('../js/splash.js');

function createMockElement(initial = {}) {
  const classes = new Set();
  const attrs = new Map();
  const listeners = new Map();
  return {
    hidden: Boolean(initial.hidden),
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      contains: (c) => classes.has(c),
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    addEventListener: (type, fn) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener: (type, fn) => {
      if (listeners.has(type)) listeners.get(type).delete(fn);
    },
    dispatch(type, event = {}) {
      for (const fn of listeners.get(type) || []) fn(event);
    },
    _classes: classes,
    _attrs: attrs,
    _listeners: listeners,
  };
}

function createMockDocument(splashEl, skipAttr = false) {
  const listeners = new Map();
  return {
    documentElement: {
      dataset: skipAttr ? { skipSplash: '1' } : {},
    },
    getElementById: (id) => (id === 'splash-screen' ? splashEl : null),
    addEventListener: (type, fn) => {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener: (type, fn) => {
      if (listeners.has(type)) listeners.get(type).delete(fn);
    },
    dispatch(type, event = {}) {
      for (const fn of listeners.get(type) || []) fn(event);
    },
    _listeners: listeners,
  };
}

test('splash exposes constants and UMD attachment on globalThis.UniRoll.splash', () => {
  assert.equal(globalThis.UniRoll.splash, splash);
  assert.equal(splash.DEFAULT_HOLD_MS, 1150);
  assert.equal(splash.FADE_OUT_MS, 260);
});

test('shouldSkipSplash detects splash=0, splash=false, and nosplash=1 query parameters', () => {
  assert.equal(splash.shouldSkipSplash(''), false);
  assert.equal(splash.shouldSkipSplash('?view=history'), false);
  assert.equal(splash.shouldSkipSplash('?cfg=abc123'), false);
  assert.equal(splash.shouldSkipSplash('?splash=0'), true);
  assert.equal(splash.shouldSkipSplash('?foo=1&nosplash=1'), true);
  assert.equal(splash.shouldSkipSplash('?splash=false'), true);
  assert.equal(splash.shouldSkipSplash('?nosplash=true'), true);
});

test('resolveSplashTiming respects prefers-reduced-motion and explicit overrides', () => {
  const normal = splash.resolveSplashTiming({}, { matchMedia: () => ({ matches: false }) });
  assert.deepEqual(normal, {
    holdMs: splash.DEFAULT_HOLD_MS,
    fadeMs: splash.FADE_OUT_MS,
    reducedMotion: false,
  });

  const reduced = splash.resolveSplashTiming({}, { matchMedia: () => ({ matches: true }) });
  assert.deepEqual(reduced, {
    holdMs: splash.REDUCED_MOTION_HOLD_MS,
    fadeMs: splash.REDUCED_FADE_OUT_MS,
    reducedMotion: true,
  });

  const custom = splash.resolveSplashTiming({ holdMs: 100, fadeMs: 0 });
  assert.equal(custom.holdMs, 100);
  assert.equal(custom.fadeMs, 0);
});

test('initSplash hides immediately when skipped via query param or dataset attribute', () => {
  const el1 = createMockElement({ hidden: false });
  let reason1 = null;
  const ctrl1 = splash.initSplash({
    rootEl: el1,
    document: createMockDocument(el1, false),
    search: '?nosplash=1',
    onComplete: (r) => { reason1 = r; },
  });
  assert.equal(el1.hidden, true);
  assert.equal(el1.getAttribute('aria-hidden'), 'true');
  assert.equal(ctrl1.isVisible(), false);
  assert.equal(reason1, 'skipped');

  const el2 = createMockElement({ hidden: false });
  let reason2 = null;
  splash.initSplash({
    rootEl: el2,
    document: createMockDocument(el2, true),
    search: '',
    onComplete: (r) => { reason2 = r; },
  });
  assert.equal(el2.hidden, true);
  assert.equal(reason2, 'skipped');
});

test('initSplash auto-dismisses after hold + fade and cleans up listeners', async () => {
  const el = createMockElement({ hidden: false });
  const doc = createMockDocument(el);
  let completedReason = null;

  const ctrl = splash.initSplash({
    rootEl: el,
    document: doc,
    search: '',
    holdMs: 25,
    fadeMs: 25,
    onComplete: (r) => { completedReason = r; },
  });

  assert.equal(ctrl.isVisible(), true);
  assert.equal(doc.documentElement.dataset.splashActive, '1');
  assert.equal(el.getAttribute('aria-hidden'), 'false');

  await new Promise((r) => setTimeout(r, 40));
  assert.equal(el.classList.contains('is-leaving'), true);
  assert.equal(ctrl.dismiss('click'), false);

  await new Promise((r) => setTimeout(r, 40));
  assert.equal(el.hidden, true);
  assert.equal(doc.documentElement.dataset.splashActive, undefined);
  assert.equal(el.classList.contains('is-leaving'), false);
  assert.equal(el.getAttribute('aria-hidden'), 'true');
  assert.equal(ctrl.isVisible(), false);
  assert.equal(completedReason, 'timer');
  assert.equal(el._listeners.get('click').size, 0);
  assert.equal(doc._listeners.get('keydown').size, 0);
});

test('initSplash dismisses immediately on click or Escape key', async () => {
  const clickEl = createMockElement({ hidden: false });
  const clickDoc = createMockDocument(clickEl);
  let clickReason = null;
  const clickCtrl = splash.initSplash({
    rootEl: clickEl,
    document: clickDoc,
    search: '',
    holdMs: 5000,
    fadeMs: 0,
    onComplete: (r) => { clickReason = r; },
  });
  clickEl.dispatch('click');
  assert.equal(clickReason, 'click');
  assert.equal(clickCtrl.isVisible(), false);
  clickCtrl.destroy();

  const keyEl = createMockElement({ hidden: false });
  const keyDoc = createMockDocument(keyEl);
  let keyReason = null;
  let prevented = false;
  let stopped = false;
  const keyCtrl = splash.initSplash({
    rootEl: keyEl,
    document: keyDoc,
    search: '',
    holdMs: 5000,
    fadeMs: 0,
    onComplete: (r) => { keyReason = r; },
  });
  keyDoc.dispatch('keydown', {
    key: 'Escape',
    preventDefault: () => { prevented = true; },
    stopPropagation: () => { stopped = true; },
  });
  assert.equal(prevented, true);
  assert.equal(stopped, true);
  assert.equal(keyReason, 'keyboard');
  assert.equal(keyCtrl.isVisible(), false);
  keyCtrl.destroy();
});

test('splash works cleanly in browser-like <script defer> VM without CommonJS', () => {
  const sandbox = {
    URLSearchParams,
    setTimeout,
    clearTimeout,
    matchMedia: () => ({ matches: false }),
  };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);

  const code = fs.readFileSync(path.join(__dirname, '../js/splash.js'), 'utf8');
  vm.runInContext(code, sandbox, { filename: '../js/splash.js' });

  assert.ok(sandbox.UniRoll && sandbox.UniRoll.splash);
  assert.equal(sandbox.UniRoll.splash.shouldSkipSplash('?splash=0'), true);
});
