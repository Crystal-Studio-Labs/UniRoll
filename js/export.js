(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.UniRoll = root.UniRoll || {};
  root.UniRoll.export = api;
}(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function slugify(value, maxLength = 40) {
    const slug = String(value || '')
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!slug) return '';
    return slug.slice(0, maxLength).replace(/-+$/g, '');
  }

  /**
   * Builds a clean slug filename, e.g. srusti-sec-c-2026-12-18.png.
   * @param {{ institutionName?: string }} branding
   * @param {{ section?: string, name?: string }} preset
   * @param {string} date
   * @param {string} ext
   * @returns {string}
   */
  function buildExportFilename(branding = {}, preset = {}, date = '', ext = 'png') {
    const cleanExt = String(ext || 'png').replace(/^\.+/, '').toLowerCase() || 'png';
    const instSlug = slugify(branding && branding.institutionName, 28) || 'uniroll';
    const sectionRaw = preset && preset.section ? String(preset.section).trim() : '';
    const sectionSlug = sectionRaw ? `sec-${slugify(sectionRaw, 16)}` : slugify(preset && preset.name, 20);
    const dateSlug = slugify(date, 20) || 'undated';

    const parts = [instSlug, sectionSlug, dateSlug].filter(Boolean);
    return `${parts.join('-')}.${cleanExt}`;
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function waitForImageReady(img, timeoutMs = 1000) {
    if (!img || !img.src) return Promise.resolve();
    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        return img.decode().catch(() => {});
      }
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const timer = setTimeout(resolve, timeoutMs);
      const finish = () => {
        clearTimeout(timer);
        resolve();
      };
      img.addEventListener('load', finish, { once: true });
      img.addEventListener('error', finish, { once: true });
    });
  }

  function shouldUseMonogramFallback(logoState) {
    if (!logoState || !logoState.url) return false;
    return logoState.status !== 'cors-ready';
  }

  /**
   * Captures the register card via html2canvas with light-card clone styling and CORS-safe logo swapping.
   * @param {HTMLElement} cardEl
   * @param {{ exportLightCard?: boolean, logoState?: object|null }} options
   * @returns {Promise<HTMLCanvasElement>}
   */
  async function captureRegisterCanvas(cardEl, options = {}) {
    if (!cardEl) {
      throw new Error('Register card element is not available.');
    }
    if (typeof root.html2canvas !== 'function') {
      throw new Error('html2canvas is unavailable. Ensure vendor/html2canvas.min.js is loaded.');
    }

    const doc = root.document;
    if (doc && doc.fonts && doc.fonts.ready) {
      try {
        await Promise.race([doc.fonts.ready, delay(1500)]);
      } catch (_) {
        // Proceed with fallback fonts if font loading check rejects.
      }
    }

    const exportLightCard = options.exportLightCard !== false;
    const logoState = options.logoState || null;

    // On mobile viewports (<=860px), the Mark Entry tab hides .register-area via display:none.
    // Temporarily reveal it offscreen when collapsed so html2canvas captures full dimensions.
    const hiddenHost = cardEl.closest('.register-area') || cardEl;
    const rect = cardEl.getBoundingClientRect();
    const needsTemporaryReveal = rect.width === 0 || rect.height === 0;
    const savedHostStyle = needsTemporaryReveal ? hiddenHost.getAttribute('style') : null;

    if (needsTemporaryReveal) {
      hiddenHost.style.cssText = [
        savedHostStyle || '',
        'display: block !important',
        'position: fixed',
        'left: -99999px',
        'top: 0',
        'width: 760px',
        'max-width: none',
        'visibility: visible',
        'pointer-events: none',
        'z-index: -1',
      ].filter(Boolean).join('; ');
    }

    try {
      const canvas = await root.html2canvas(cardEl, {
        backgroundColor: exportLightCard ? '#ffffff' : null,
        scale: 2,
        useCORS: true,
        allowTaint: false,
        logging: false,
        onclone: async (clonedDoc, clonedCard) => {
          if (needsTemporaryReveal && clonedCard) {
            const clonedHost = clonedCard.closest('.register-area') || clonedCard;
            clonedHost.style.display = 'block';
            clonedHost.style.position = 'static';
            clonedHost.style.left = 'auto';
            clonedHost.style.width = '760px';
          }

          if (exportLightCard && clonedDoc && clonedDoc.documentElement) {
            const rootStyle = clonedDoc.documentElement.style;
            clonedDoc.documentElement.dataset.theme = 'paper';
            clonedDoc.documentElement.dataset.colorScheme = 'light';
            const lightSoft = rootStyle.getPropertyValue('--accent-soft-light').trim();
            if (lightSoft) {
              rootStyle.setProperty('--accent-soft', lightSoft);
            }
            const accentHex = rootStyle.getPropertyValue('--accent').trim();
            if (accentHex) {
              rootStyle.setProperty('--accent-text', accentHex);
            }
            if (clonedCard) {
              clonedCard.style.backgroundColor = '#ffffff';
              clonedCard.style.color = '#1e293b';
            }
          }

          const scope = clonedCard || clonedDoc;
          if (!scope || typeof scope.querySelectorAll !== 'function') return;

          const logoImgs = Array.from(scope.querySelectorAll('[data-export-logo]'));
          const pendingDecodes = [];

          for (const img of logoImgs) {
            img.removeAttribute('srcset');
            img.removeAttribute('crossorigin');

            if (logoState && logoState.status === 'cors-ready' && logoState.exportDataUrl) {
              img.src = logoState.exportDataUrl;
              img.hidden = false;
              img.style.display = '';
            } else if (logoState && logoState.monogramDataUrl) {
              img.src = logoState.monogramDataUrl;
              img.hidden = false;
              img.style.display = '';
            } else if (img.src && !img.src.startsWith('data:')) {
              img.removeAttribute('src');
              img.hidden = true;
              img.style.display = 'none';
            }

            if (img.src && img.src.startsWith('data:')) {
              pendingDecodes.push(waitForImageReady(img));
            }
          }

          if (pendingDecodes.length > 0) {
            await Promise.all(pendingDecodes);
          }
        },
      });

      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('Captured register canvas has zero dimensions.');
      }
      return canvas;
    } finally {
      if (needsTemporaryReveal) {
        if (savedHostStyle === null) {
          hiddenHost.removeAttribute('style');
        } else {
          hiddenHost.setAttribute('style', savedHostStyle);
        }
      }
    }
  }

  function triggerDownload(href, filename) {
    const doc = root.document;
    if (!doc) {
      throw new Error('Document is unavailable for download.');
    }
    const link = doc.createElement('a');
    link.download = filename;
    link.href = href;
    link.rel = 'noopener';
    doc.body.appendChild(link);
    link.click();
    doc.body.removeChild(link);
  }

  function canvasToPngBlob(canvas) {
    return new Promise((resolve, reject) => {
      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to encode PNG image.'));
          }
        }, 'image/png');
        return;
      }
      try {
        const dataUrl = canvas.toDataURL('image/png');
        const parts = dataUrl.split(',');
        const bytes = atob(parts[1]);
        const buf = new Uint8Array(bytes.length);
        for (let i = 0; i < bytes.length; i += 1) {
          buf[i] = bytes.charCodeAt(i);
        }
        resolve(new Blob([buf], { type: 'image/png' }));
      } catch (err) {
        reject(err);
      }
    });
  }

  function normalizeFilename(filename, ext) {
    const fallback = `uniroll-register.${ext}`;
    const clean = String(filename || '').trim();
    if (!clean) return fallback;
    return clean.toLowerCase().endsWith(`.${ext}`) ? clean : `${clean}.${ext}`;
  }

  /**
   * Exports the register card as a PNG download.
   * @param {HTMLElement} cardEl
   * @param {string} filename
   * @param {object} options
   * @returns {Promise<{ ok: boolean, usedMonogramFallback: boolean, error?: string }>}
   */
  async function exportPng(cardEl, filename, options = {}) {
    const usedMonogramFallback = shouldUseMonogramFallback(options && options.logoState);
    try {
      const canvas = await captureRegisterCanvas(cardEl, options);
      const dataUrl = canvas.toDataURL('image/png');
      triggerDownload(dataUrl, normalizeFilename(filename, 'png'));
      return { ok: true, usedMonogramFallback };
    } catch (err) {
      return { ok: false, usedMonogramFallback, error: err && err.message ? err.message : 'PNG export failed.' };
    }
  }

  /**
   * Exports the register card as an A4 PDF (auto portrait/landscape).
   * @param {HTMLElement} cardEl
   * @param {string} filename
   * @param {object} options
   * @returns {Promise<{ ok: boolean, usedMonogramFallback: boolean, error?: string }>}
   */
  async function exportPdf(cardEl, filename, options = {}) {
    const usedMonogramFallback = shouldUseMonogramFallback(options && options.logoState);
    try {
      if (!root.jspdf || typeof root.jspdf.jsPDF !== 'function') {
        throw new Error('jsPDF is unavailable. Ensure vendor/jspdf.umd.min.js is loaded.');
      }
      const canvas = await captureRegisterCanvas(cardEl, options);
      const { jsPDF } = root.jspdf;
      const orientation = canvas.width > canvas.height ? 'landscape' : 'portrait';
      const pdf = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
      const margin = 10;
      const pageWidth = pdf.internal.pageSize.getWidth() - margin * 2;
      const pageHeight = pdf.internal.pageSize.getHeight() - margin * 2;
      const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
      const width = canvas.width * ratio;
      const height = canvas.height * ratio;
      const x = (pageWidth - width) / 2 + margin;
      const y = (pageHeight - height) / 2 + margin;

      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', x, y, width, height);
      pdf.save(normalizeFilename(filename, 'pdf'));
      return { ok: true, usedMonogramFallback };
    } catch (err) {
      return { ok: false, usedMonogramFallback, error: err && err.message ? err.message : 'PDF export failed.' };
    }
  }

  /**
   * Shares the register PNG via Web Share API when file sharing is supported, falling back to PNG download.
   * @param {HTMLElement} cardEl
   * @param {string} filename
   * @param {string} summaryText
   * @param {object} options
   * @returns {Promise<{ ok: boolean, method: 'share'|'download', usedMonogramFallback: boolean, cancelled?: boolean, error?: string }>}
   */
  async function shareRegister(cardEl, filename, summaryText = '', options = {}) {
    const usedMonogramFallback = shouldUseMonogramFallback(options && options.logoState);
    const pngName = normalizeFilename(filename, 'png');
    try {
      const canvas = await captureRegisterCanvas(cardEl, options);
      const blob = await canvasToPngBlob(canvas);
      const nav = root.navigator;

      if (nav && typeof nav.share === 'function' && typeof root.File === 'function') {
        const pngFile = new root.File([blob], pngName, { type: 'image/png' });
        const canShareFiles = typeof nav.canShare === 'function' && nav.canShare({ files: [pngFile] });
        if (canShareFiles) {
          try {
            await nav.share({
              files: [pngFile],
              title: (options && options.title) || 'UniRoll',
              text: String(summaryText || ''),
            });
            return { ok: true, method: 'share', usedMonogramFallback };
          } catch (shareErr) {
            if (shareErr && shareErr.name === 'AbortError') {
              return { ok: false, method: 'share', cancelled: true, usedMonogramFallback, error: 'Share cancelled.' };
            }
            // Non-abort share error falls through to PNG download.
          }
        }
      }

      const objectUrl = URL.createObjectURL(blob);
      try {
        triggerDownload(objectUrl, pngName);
      } finally {
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      }
      return { ok: true, method: 'download', usedMonogramFallback };
    } catch (err) {
      return {
        ok: false,
        method: 'download',
        usedMonogramFallback,
        error: err && err.message ? err.message : 'Share failed.',
      };
    }
  }

  function escapeCsvCell(value) {
    const text = String(value == null ? '' : value);
    if (/[",\r\n]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  }

  /**
   * Downloads a UTF-8 CSV file with columns Roll,Code,Name,Status.
   * @param {{ branding?: object, preset?: object, date?: string }} context
   * @param {Array<{ roll: number|string, code?: string, name?: string }>} roster
   * @param {{ presentSet?: Set|Array }} parsed
   * @param {string} filename
   * @returns {{ ok: boolean, filename: string, error?: string }}
   */
  function exportCsv(context = {}, roster = [], parsed = {}, filename = '') {
    try {
      const ctx = context || {};
      const resolvedFilename = normalizeFilename(
        filename || buildExportFilename(ctx.branding, ctx.preset, ctx.date, 'csv'),
        'csv'
      );

      const rawPresent = parsed && parsed.presentSet;
      const presentSet = rawPresent instanceof Set
        ? rawPresent
        : new Set(Array.isArray(rawPresent) ? rawPresent : []);

      const rows = [['Roll', 'Code', 'Name', 'Status'].join(',')];
      for (const item of roster || []) {
        const roll = item && item.roll != null ? item.roll : '';
        const code = item && item.code != null && item.code !== '' ? item.code : String(roll);
        const name = item && item.name ? item.name : '';
        const isPresent = presentSet.has(roll) || presentSet.has(code);
        const status = isPresent ? 'Present' : 'Absent';
        rows.push([
          escapeCsvCell(roll),
          escapeCsvCell(code),
          escapeCsvCell(name),
          escapeCsvCell(status),
        ].join(','));
      }

      const csvContent = `\uFEFF${rows.join('\r\n')}\r\n`;
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const objectUrl = URL.createObjectURL(blob);
      try {
        triggerDownload(objectUrl, resolvedFilename);
      } finally {
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      }
      return { ok: true, filename: resolvedFilename };
    } catch (err) {
      return {
        ok: false,
        filename: String(filename || ''),
        error: err && err.message ? err.message : 'CSV export failed.',
      };
    }
  }

  /**
   * Copies plain-text summary using Clipboard API with textarea fallback.
   * @param {string} summaryText
   * @returns {Promise<{ ok: boolean, method?: string, error?: string }>}
   */
  async function copySummaryText(summaryText) {
    const text = String(summaryText || '');
    const nav = root.navigator;
    if (nav && nav.clipboard && typeof nav.clipboard.writeText === 'function') {
      try {
        await nav.clipboard.writeText(text);
        return { ok: true, method: 'clipboard' };
      } catch (_) {
        // Fall through to execCommand fallback.
      }
    }

    const doc = root.document;
    if (!doc || !doc.body) {
      return { ok: false, error: 'Clipboard unavailable.' };
    }

    const textarea = doc.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    doc.body.appendChild(textarea);

    try {
      textarea.focus();
      textarea.select();
      const copied = typeof doc.execCommand === 'function' && doc.execCommand('copy');
      if (!copied) {
        return { ok: false, error: 'Copy command was rejected.' };
      }
      return { ok: true, method: 'execCommand' };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Copy failed.' };
    } finally {
      doc.body.removeChild(textarea);
    }
  }

  /**
   * Opens the browser print dialog for the print stylesheet.
   */
  function printRegister() {
    if (typeof root.print === 'function') {
      root.print();
    }
  }

  return {
    buildExportFilename,
    captureRegisterCanvas,
    exportPng,
    exportPdf,
    shareRegister,
    exportCsv,
    copySummaryText,
    printRegister,
  };
}));
