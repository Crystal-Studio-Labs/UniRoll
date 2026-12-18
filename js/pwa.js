(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.UniRoll = root.UniRoll || {};
  root.UniRoll.pwa = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function isStandaloneMode() {
    const mediaStandalone = Boolean(
      root.matchMedia && root.matchMedia('(display-mode: standalone)').matches
    );
    const iosStandalone = Boolean(root.navigator && root.navigator.standalone === true);
    return mediaStandalone || iosStandalone;
  }

  function isIosSafariNonStandalone() {
    const nav = root.navigator;
    if (!nav || !nav.userAgent) return false;
    if (isStandaloneMode()) return false;

    const ua = nav.userAgent;
    const isIosDevice = /iphone|ipad|ipod/i.test(ua)
      || (/macintosh/i.test(ua) && typeof nav.maxTouchPoints === 'number' && nav.maxTouchPoints > 1);
    if (!isIosDevice) return false;

    const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios|opios|chrome/i.test(ua);
    return isSafari;
  }

  /**
   * Initializes PWA lifecycle: service worker registration, install prompt,
   * offline detection, update waiting state, and iOS Add-to-Home-Screen hint.
   * @param {object} callbacks
   * @returns {{ promptInstall: () => Promise<object>, applyUpdate: () => boolean, isOnline: boolean, isStandalone: boolean }}
   */
  function initPwa(callbacks = {}) {
    const {
      onInstallReady,
      onInstalled,
      onOfflineChange,
      onUpdateReady,
      onIosHint,
    } = callbacks || {};

    let deferredPrompt = null;
    let swRegistration = null;
    let shouldReloadOnControllerChange = false;

    if (typeof onIosHint === 'function') {
      onIosHint(isIosSafariNonStandalone());
    }

    const notifyOffline = () => {
      if (typeof onOfflineChange === 'function') {
        const isOnline = typeof root.navigator !== 'undefined' ? root.navigator.onLine !== false : true;
        onOfflineChange(!isOnline);
      }
    };

    notifyOffline();

    if (typeof root.addEventListener === 'function') {
      root.addEventListener('online', notifyOffline);
      root.addEventListener('offline', notifyOffline);

      root.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault();
        deferredPrompt = event;
        if (typeof onInstallReady === 'function') {
          onInstallReady(true);
        }
      });

      root.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        if (typeof onInstallReady === 'function') {
          onInstallReady(false);
        }
        if (typeof onInstalled === 'function') {
          onInstalled();
        }
      });
    }

    function applyUpdate() {
      if (swRegistration && swRegistration.waiting) {
        shouldReloadOnControllerChange = true;
        swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
        return true;
      }
      return false;
    }

    async function promptInstall() {
      if (!deferredPrompt) {
        return { outcome: 'unavailable' };
      }
      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (typeof onInstallReady === 'function') {
        onInstallReady(false);
      }
      return choice || { outcome: 'dismissed' };
    }

    const nav = root.navigator;
    const protocol = root.location && root.location.protocol;
    const canRegisterSw = Boolean(
      nav && 'serviceWorker' in nav && (protocol === 'http:' || protocol === 'https:')
    );

    if (canRegisterSw) {
      nav.serviceWorker.addEventListener('controllerchange', () => {
        if (!shouldReloadOnControllerChange) return;
        shouldReloadOnControllerChange = false;
        if (root.location && typeof root.location.reload === 'function') {
          root.location.reload();
        }
      });

      nav.serviceWorker.register('./sw.js')
        .then((registration) => {
          swRegistration = registration;

          if (registration.waiting && nav.serviceWorker.controller) {
            if (typeof onUpdateReady === 'function') {
              onUpdateReady(applyUpdate);
            }
          }

          registration.addEventListener('updatefound', () => {
            const installing = registration.installing;
            if (!installing) return;
            installing.addEventListener('statechange', () => {
              if (installing.state === 'installed' && nav.serviceWorker.controller) {
                if (typeof onUpdateReady === 'function') {
                  onUpdateReady(applyUpdate);
                }
              }
            });
          });
        })
        .catch(() => {
          // Offline or insecure/local registration errors should never break app initialization.
        });
    }

    return {
      promptInstall,
      applyUpdate,
      get isOnline() {
        return typeof root.navigator !== 'undefined' ? root.navigator.onLine !== false : true;
      },
      get isStandalone() {
        return isStandaloneMode();
      },
    };
  }

  return {
    initPwa,
  };
}));
