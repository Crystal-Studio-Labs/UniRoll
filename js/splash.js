(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  const uni = (root.UniRoll = root.UniRoll || {});
  uni.splash = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const DEFAULT_HOLD_MS = 1150;
  const REDUCED_MOTION_HOLD_MS = 220;
  const FADE_OUT_MS = 260;
  const REDUCED_FADE_OUT_MS = 120;
  const FAILSAFE_TIMEOUT_MS = 2800;

  let standaloneFailsafeTimer = null;

  function clearStandaloneFailsafe() {
    if (standaloneFailsafeTimer !== null) {
      clearTimeout(standaloneFailsafeTimer);
      standaloneFailsafeTimer = null;
    }
  }

  /**
   * Returns true when the query string explicitly disables the launch splash screen.
   * @param {string} search
   * @returns {boolean}
   */
  function shouldSkipSplash(search = '') {
    const raw = String(search || '').trim();
    if (!raw) return false;
    try {
      const normalized = raw.startsWith('?') ? raw.slice(1) : raw;
      const params = new URLSearchParams(normalized);
      const splashParam = params.get('splash');
      const noSplashParam = params.get('nosplash');
      return (
        splashParam === '0' ||
        String(splashParam || '').toLowerCase() === 'false' ||
        noSplashParam === '1' ||
        String(noSplashParam || '').toLowerCase() === 'true'
      );
    } catch (_) {
      return false;
    }
  }

  /**
   * Detects prefers-reduced-motion safely across browsers and test environments.
   * @param {object} rootObj
   * @returns {boolean}
   */
  function prefersReducedMotion(rootObj = root) {
    try {
      return Boolean(
        rootObj &&
        typeof rootObj.matchMedia === 'function' &&
        rootObj.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    } catch (_) {
      return false;
    }
  }

  /**
   * Resolves hold and fade-out durations according to motion preferences and overrides.
   * @param {object} options
   * @param {object} rootObj
   * @returns {{ holdMs: number, fadeMs: number, reducedMotion: boolean }}
   */
  function resolveSplashTiming(options = {}, rootObj = root) {
    const reducedMotion = Boolean(options.reducedMotion) || prefersReducedMotion(rootObj);
    const customHold = Number(options.holdMs);
    const customFade = Number(options.fadeMs);

    const holdMs = Number.isFinite(customHold) && customHold >= 0
      ? customHold
      : (reducedMotion ? REDUCED_MOTION_HOLD_MS : DEFAULT_HOLD_MS);

    const fadeMs = Number.isFinite(customFade) && customFade >= 0
      ? customFade
      : (reducedMotion ? REDUCED_FADE_OUT_MS : FADE_OUT_MS);

    return { holdMs, fadeMs, reducedMotion };
  }

  function setSplashActiveFlag(doc, active) {
    if (!doc || !doc.documentElement || !doc.documentElement.dataset) return;
    if (active) {
      doc.documentElement.dataset.splashActive = '1';
    } else {
      delete doc.documentElement.dataset.splashActive;
    }
  }

  function hideImmediately(splashEl, doc) {
    setSplashActiveFlag(doc, false);
    if (!splashEl) return;
    if (splashEl.classList && typeof splashEl.classList.remove === 'function') {
      splashEl.classList.remove('is-leaving');
    }
    splashEl.hidden = true;
    if (typeof splashEl.setAttribute === 'function') {
      splashEl.setAttribute('aria-hidden', 'true');
    }
  }

  /**
   * Manages the UniRoll launch splash lifecycle (auto-dismiss, click/key skip, reduced motion).
   * @param {object} options
   * @returns {{ dismiss: (reason?: string) => boolean, isVisible: () => boolean, destroy: () => void }}
   */
  function initSplash(options = {}) {
    clearStandaloneFailsafe();

    const doc = options.document || root.document;
    const splashEl = options.rootEl || (doc && typeof doc.getElementById === 'function' ? doc.getElementById('splash-screen') : null);
    const onComplete = typeof options.onComplete === 'function' ? options.onComplete : null;

    if (!splashEl) {
      setSplashActiveFlag(doc, false);
      if (onComplete) onComplete('missing');
      return {
        dismiss: () => false,
        isVisible: () => false,
        destroy: () => {},
      };
    }

    const search = options.search !== undefined
      ? options.search
      : (root.location && root.location.search ? root.location.search : '');

    const docSkipped = Boolean(
      doc && doc.documentElement && doc.documentElement.dataset && doc.documentElement.dataset.skipSplash === '1'
    );

    if (Boolean(options.skip) || docSkipped || shouldSkipSplash(search)) {
      hideImmediately(splashEl, doc);
      if (onComplete) onComplete('skipped');
      return {
        dismiss: () => false,
        isVisible: () => false,
        destroy: () => {},
      };
    }

    const timing = resolveSplashTiming(options, root);
    let dismissed = false;
    let finalized = false;
    let holdTimer = null;
    let fadeTimer = null;

    setSplashActiveFlag(doc, true);
    splashEl.hidden = false;
    if (typeof splashEl.setAttribute === 'function') {
      splashEl.setAttribute('aria-hidden', 'false');
    }

    function detachListeners() {
      if (typeof splashEl.removeEventListener === 'function') {
        splashEl.removeEventListener('click', onSplashClick);
      }
      if (doc && typeof doc.removeEventListener === 'function') {
        doc.removeEventListener('keydown', onSplashKeydown, true);
      }
    }

    function finalize(reason) {
      if (finalized) return;
      finalized = true;
      if (fadeTimer !== null) {
        clearTimeout(fadeTimer);
        fadeTimer = null;
      }
      hideImmediately(splashEl, doc);
      if (onComplete) onComplete(reason);
    }

    function dismiss(reason = 'manual') {
      if (dismissed || finalized) return false;
      dismissed = true;

      if (holdTimer !== null) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      detachListeners();

      if (splashEl.classList && typeof splashEl.classList.add === 'function') {
        splashEl.classList.add('is-leaving');
      }
      if (typeof splashEl.setAttribute === 'function') {
        splashEl.setAttribute('aria-hidden', 'true');
      }

      if (timing.fadeMs === 0) {
        finalize(reason);
      } else {
        fadeTimer = setTimeout(() => finalize(reason), timing.fadeMs);
      }
      return true;
    }

    function onSplashClick() {
      dismiss('click');
    }

    function onSplashKeydown(event) {
      if (!event || finalized || dismissed) return;
      const key = event.key;
      if (key === 'Escape' || key === 'Enter' || key === ' ') {
        if (typeof event.preventDefault === 'function') event.preventDefault();
        if (typeof event.stopPropagation === 'function') event.stopPropagation();
        dismiss('keyboard');
      }
    }

    if (typeof splashEl.addEventListener === 'function') {
      splashEl.addEventListener('click', onSplashClick);
    }
    if (doc && typeof doc.addEventListener === 'function') {
      doc.addEventListener('keydown', onSplashKeydown, true);
    }

    holdTimer = setTimeout(() => dismiss('timer'), timing.holdMs);

    return {
      dismiss,
      isVisible: () => !finalized && !splashEl.hidden,
      destroy() {
        if (holdTimer !== null) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }
        if (fadeTimer !== null) {
          clearTimeout(fadeTimer);
          fadeTimer = null;
        }
        detachListeners();
        setSplashActiveFlag(doc, false);
        finalized = true;
        dismissed = true;
      },
    };
  }

  // Standalone browser safety net: ensures splash never stays stuck if app.js fails to load.
  if (root && root.document && typeof root.document.getElementById === 'function') {
    standaloneFailsafeTimer = setTimeout(() => {
      const el = root.document.getElementById('splash-screen');
      if (el && !el.hidden) {
        hideImmediately(el, root.document);
      }
    }, FAILSAFE_TIMEOUT_MS);
  }

  return {
    DEFAULT_HOLD_MS,
    REDUCED_MOTION_HOLD_MS,
    FADE_OUT_MS,
    REDUCED_FADE_OUT_MS,
    shouldSkipSplash,
    prefersReducedMotion,
    resolveSplashTiming,
    initSplash,
  };
}));
