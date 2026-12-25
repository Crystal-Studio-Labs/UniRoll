(function () {
  'use strict';

  const {
    config,
    parser,
    storage,
    branding: brandingMod,
    export: exportMod,
    pwa: pwaMod,
    splash: splashMod,
  } = window.UniRoll || {};

  if (!config || !parser || !storage || !brandingMod || !exportMod || !pwaMod) {
    return;
  }

  const IOS_HINT_DISMISSED_KEY = 'uniroll_ios_hint_dismissed';
  const $ = (id) => document.getElementById(id);

  function createPresetId() {
    return `preset-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const els = {
    // Splash & Topbar
    splashScreen: $('splash-screen'),
    topbarLogo: $('topbar-logo'),
    topbarInstitution: $('topbar-institution'),
    topbarDepartment: $('topbar-department'),
    topbarSectionTag: $('topbar-section-tag'),
    topbarQuickStats: $('topbar-quick-stats'),
    offlineBadge: $('offline-badge'),
    presetSelect: $('preset-select'),
    historyButton: $('history-button'),
    historyCountBadge: $('history-count-badge'),
    setupButton: $('setup-button'),
    themeButton: $('theme-button'),
    themeLabel: $('theme-label'),
    aboutButton: $('about-button'),
    paletteButton: $('palette-button'),
    exportMenuBtn: $('export-menu-btn'),
    exportDropdown: $('export-dropdown'),
    menuPngBtn: $('menu-png-btn'),
    menuPdfBtn: $('menu-pdf-btn'),
    menuShareBtn: $('menu-share-btn'),
    menuCopyBtn: $('menu-copy-btn'),
    menuCsvBtn: $('menu-csv-btn'),
    menuPrintBtn: $('menu-print-btn'),
    installButton: $('install-button'),

    // Banners & Mobile Bar
    shareImportBanner: $('share-import-banner'),
    shareImportSummary: $('share-import-summary'),
    applyShareBtn: $('apply-share-btn'),
    dismissShareBtn: $('dismiss-share-btn'),
    iosInstallBanner: $('ios-install-banner'),
    dismissIosBtn: $('dismiss-ios-btn'),
    mainWorkspace: $('main-workspace'),
    workspaceEyebrow: $('workspace-eyebrow'),
    mobileQuickStats: $('mobile-quick-stats'),

    // Entry Panel
    date: $('date'),
    quickSection: $('quick-section'),
    quickPeriod: $('quick-period'),
    quickSubject: $('quick-subject'),
    quickFaculty: $('quick-faculty'),
    modePresentBtn: $('mode-present-btn'),
    modeAbsentBtn: $('mode-absent-btn'),
    rollInputLabel: $('roll-input-label'),
    allPresentBtn: $('all-present-btn'),
    sampleButton: $('sample-button'),
    rollInput: $('roll-input'),
    rollRangeHint: $('roll-range-hint'),
    entryNotes: $('entry-notes'),
    saveEntryBtn: $('save-entry-btn'),
    updateButton: $('update-button'),
    clearButton: $('clear-button'),
    inputFeedback: $('input-feedback'),

    // Register Area & Export Card
    pngButton: $('png-button'),
    pdfButton: $('pdf-button'),
    shareButton: $('share-button'),
    copyButton: $('copy-button'),
    csvButton: $('csv-button'),
    printButton: $('print-button'),
    exportCard: $('export-card'),
    cardLogo: $('card-logo'),
    cardInstitution: $('card-institution'),
    cardDepartment: $('card-department'),
    registerSection: $('register-section'),
    registerDate: $('register-date'),
    cardSubjectWrap: $('card-subject-wrap'),
    cardSubject: $('card-subject'),
    cardFacultyWrap: $('card-faculty-wrap'),
    cardFaculty: $('card-faculty'),
    cardPeriodWrap: $('card-period-wrap'),
    cardPeriod: $('card-period'),
    cardModeLabel: $('card-mode-label'),
    presentCount: $('present-count'),
    absentCount: $('absent-count'),
    totalCount: $('total-count'),
    percentage: $('percentage'),
    cardGroupLabel: $('card-group-label'),
    attendanceGrid: $('attendance-grid'),
    cardNotesRow: $('card-notes-row'),
    cardNotes: $('card-notes'),
    cardPresetFootnote: $('card-preset-footnote'),

    // Mobile Navigation & Sheets
    mobileQuickSaveBtn: $('mobile-quick-save-btn'),
    navEntryBtn: $('nav-entry-btn'),
    navRegisterBtn: $('nav-register-btn'),
    navExportBtn: $('nav-export-btn'),
    navHistoryBtn: $('nav-history-btn'),
    mobileHistoryBadge: $('mobile-history-badge'),
    navMenuBtn: $('nav-menu-btn'),
    mobileExportSheet: $('mobile-export-sheet'),
    closeExportSheetBtn: $('close-export-sheet-btn'),
    sheetSaveBtn: $('sheet-save-btn'),
    sheetPngBtn: $('sheet-png-btn'),
    sheetPdfBtn: $('sheet-pdf-btn'),
    sheetShareBtn: $('sheet-share-btn'),
    sheetCopyBtn: $('sheet-copy-btn'),
    sheetCsvBtn: $('sheet-csv-btn'),
    sheetPrintBtn: $('sheet-print-btn'),
    mobileMenuSheet: $('mobile-menu-sheet'),
    closeMenuSheetBtn: $('close-menu-sheet-btn'),
    sheetSetupBtn: $('sheet-setup-btn'),
    sheetThemeBtn: $('sheet-theme-btn'),
    mobileMenuThemeBadge: $('mobile-menu-theme-badge'),
    sheetAboutBtn: $('sheet-about-btn'),
    sheetPaletteBtn: $('sheet-palette-btn'),
    sheetInstallBtn: $('sheet-install-btn'),

    // About Modal
    aboutModal: $('about-modal'),
    closeAboutBtn: $('close-about-btn'),
    aboutDoneBtn: $('about-done-btn'),
    aboutLocalStats: $('about-local-stats'),
    footerAboutBtn: $('footer-about-btn'),

    // Setup Modal
    setupModal: $('setup-modal'),
    closeSetupBtn: $('close-setup-btn'),
    setupDoneBtn: $('setup-done-btn'),
    tabBtns: Array.from(document.querySelectorAll('.modal-tab[data-tab]')),
    tabPanels: {
      branding: $('tab-panel-branding'),
      class: $('tab-panel-class'),
      roster: $('tab-panel-roster'),
      share: $('tab-panel-share'),
    },
    setupInstitution: $('setup-institution'),
    setupDepartment: $('setup-department'),
    setupLogoUrl: $('setup-logo-url'),
    setupLogoClear: $('setup-logo-clear'),
    setupLogoPreview: $('setup-logo-preview'),
    setupLogoCorsBadge: $('setup-logo-cors-badge'),
    setupLogoHint: $('setup-logo-hint'),
    setupTheme: $('setup-theme'),
    setupAccentColor: $('setup-accent-color'),
    setupAccentHex: $('setup-accent-hex'),
    setupAccentSwatches: $('setup-accent-swatches'),
    setupExportLightCard: $('setup-export-light-card'),

    setupPresetSelect: $('setup-preset-select'),
    presetSaveBtn: $('preset-save-btn'),
    presetNewBtn: $('preset-new-btn'),
    presetDuplicateBtn: $('preset-duplicate-btn'),
    presetDeleteBtn: $('preset-delete-btn'),
    setupPresetName: $('setup-preset-name'),
    setupSection: $('setup-section'),
    setupSubject: $('setup-subject'),
    setupFaculty: $('setup-faculty'),
    setupPeriod: $('setup-period'),
    setupGroupSize: $('setup-group-size'),
    setupStartRoll: $('setup-start-roll'),
    setupEndRoll: $('setup-end-roll'),
    setupPrefix: $('setup-prefix'),
    setupZeroPad: $('setup-zero-pad'),
    setupExcludedRolls: $('setup-excluded-rolls'),
    setupRosterPreview: $('setup-roster-preview'),

    setupShowNames: $('setup-show-names'),
    setupRosterText: $('setup-roster-text'),
    setupRosterNameCount: $('setup-roster-name-count'),

    shareLinkPreview: $('share-link-preview'),
    copyShareLinkBtn: $('copy-share-link-btn'),
    downloadBackupBtn: $('download-backup-btn'),
    restoreJsonInput: $('restore-json-input'),
    restoreBackupBtn: $('restore-backup-btn'),
    shareBackupFeedback: $('share-backup-feedback'),

    // History Drawer
    historyModal: $('history-modal'),
    closeHistoryBtn: $('close-history-btn'),
    historySearch: $('history-search'),
    historyDateFilter: $('history-date-filter'),
    historyClearFilterBtn: $('history-clear-filter-btn'),
    historyList: $('history-list'),
    historyEmpty: $('history-empty'),

    // Command Palette
    commandPaletteModal: $('command-palette-modal'),
    paletteInput: $('palette-input'),
    paletteList: $('palette-list'),
    closePaletteBtn: $('close-palette-btn'),

    // Footer & Toasts
    footerStatus: $('footer-status'),
    swUpdateToast: $('sw-update-toast'),
    swUpdateBtn: $('sw-update-btn'),
    swDismissBtn: $('sw-dismiss-btn'),
    toastRegion: $('toast-region'),
  };

  const store = storage.createStore();
  let state = store.loadState();
  if (!state.draft.date) {
    state.draft.date = parser.localDateISO();
  }

  let pendingShare = null;
  let lastRoster = [];
  let lastParsed = null;
  let activeModalEl = null;
  let lastFocusedEl = null;
  let logoDebounceTimer = null;
  let swApplyUpdateFn = null;
  let pwaCtrl = null;
  let splashCtrl = null;

  const logoManager = brandingMod.createLogoManager({
    onStatusChange: renderLogoStatus,
  });

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActivePreset() {
    return (
      state.presets.find((preset) => preset.id === state.activePresetId) ||
      state.presets[0] ||
      config.sanitizePreset(config.DEFAULT_PRESET)
    );
  }

  function persistState() {
    const result = store.saveState(state);
    if (result && !result.ok && result.error) {
      showToast(result.error, 'error');
    }
  }

  function showToast(message, type = 'info') {
    if (!els.toastRegion || !message) return;
    const toast = document.createElement('div');
    toast.className = `toast${type === 'error' ? ' is-error' : ''}`;
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    els.toastRegion.appendChild(toast);

    window.setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function getLogoTargets() {
    return [els.topbarLogo, els.cardLogo, els.setupLogoPreview].filter(Boolean);
  }

  function refreshLogo() {
    const b = state.branding;
    logoManager.loadLogo(b.logoUrl, b.institutionName, b.accentColor, getLogoTargets());
  }

  function renderLogoStatus(logoState) {
    if (!els.setupLogoCorsBadge || !els.setupLogoHint) return;
    const status = (logoState && logoState.status) || 'none';
    els.setupLogoCorsBadge.className = 'cors-badge';

    if (status === 'cors-ready') {
      els.setupLogoCorsBadge.classList.add('is-ready');
      els.setupLogoCorsBadge.textContent = 'CORS ready (PNG/PDF)';
    } else if (status === 'cors-blocked') {
      els.setupLogoCorsBadge.classList.add('is-blocked');
      els.setupLogoCorsBadge.textContent = 'CORS blocked (Monogram in PNG/PDF)';
    } else if (status === 'error') {
      els.setupLogoCorsBadge.classList.add('is-error');
      els.setupLogoCorsBadge.textContent = 'Logo could not load';
    } else if (status === 'loading') {
      els.setupLogoCorsBadge.textContent = 'Checking logo link...';
    } else {
      els.setupLogoCorsBadge.textContent = 'Monogram fallback active';
    }

    if (logoState && logoState.message) {
      els.setupLogoHint.textContent = logoState.message;
    } else {
      els.setupLogoHint.textContent =
        'Paste a direct https:// or http:// image link. If the host blocks CORS, PNG/PDF export automatically uses your institution monogram while preview and Print show the linked image.';
    }
  }

  const THEME_ORDER = ['auto', 'light', 'dark'];
  const THEME_LABELS = {
    auto: 'Auto',
    light: 'White',
    paper: 'White',
    white: 'White',
    dark: 'Black',
    midnight: 'Black',
    nordic: 'Black',
    obsidian: 'Black',
    forest: 'Black',
    tokyo: 'Black',
    black: 'Black',
  };

  function normalizeThemeChoice(theme) {
    const clean = String(theme || '').trim().toLowerCase();
    if (clean === 'light' || clean === 'paper' || clean === 'white') return 'light';
    if (clean === 'dark' || clean === 'black' || clean === 'midnight' || clean === 'nordic' || clean === 'obsidian' || clean === 'forest' || clean === 'tokyo') {
      return 'dark';
    }
    return 'auto';
  }

  function formatThemeLabel(theme) {
    return THEME_LABELS[String(theme || '').toLowerCase()] || 'Auto';
  }

  function applyBrandingUI() {
    brandingMod.applyThemeAndAccent(state.branding);
    const inst = state.branding.institutionName || config.DEFAULT_BRANDING.institutionName;
    const dept = typeof state.branding.department === 'string'
      ? state.branding.department
      : config.DEFAULT_BRANDING.department;

    els.topbarInstitution.textContent = inst;
    els.topbarDepartment.textContent = dept;
    els.topbarDepartment.hidden = !dept;
    els.cardInstitution.textContent = inst;
    els.cardDepartment.textContent = dept;
    els.cardDepartment.hidden = !dept;
    const themeName = formatThemeLabel(state.branding.theme);
    els.themeLabel.textContent = themeName;
    if (els.mobileMenuThemeBadge) {
      els.mobileMenuThemeBadge.textContent = themeName;
    }

    renderAccentSwatches();
    refreshLogo();
  }

  function renderAccentSwatches() {
    if (!els.setupAccentSwatches) return;
    const current = (state.branding.accentColor || '').toLowerCase();
    els.setupAccentSwatches.innerHTML = '';

    (config.ACCENT_PRESETS || []).forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch-btn';
      const active = item.hex.toLowerCase() === current;
      if (active) btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.dataset.accent = item.hex;

      const dot = document.createElement('span');
      dot.className = 'swatch-dot';
      dot.style.backgroundColor = item.hex;

      const label = document.createElement('span');
      label.textContent = item.name;

      btn.appendChild(dot);
      btn.appendChild(label);
      els.setupAccentSwatches.appendChild(btn);
    });
  }

  function populatePresetSelects() {
    const selects = [els.presetSelect, els.setupPresetSelect].filter(Boolean);
    selects.forEach((select) => {
      select.innerHTML = '';
      state.presets.forEach((preset) => {
        const opt = document.createElement('option');
        opt.value = preset.id;
        const sec = preset.section ? ` (${preset.section})` : '';
        opt.textContent = `${preset.name}${sec}`;
        select.appendChild(opt);
      });
      select.value = state.activePresetId;
    });

    if (els.presetDeleteBtn) {
      els.presetDeleteBtn.disabled = state.presets.length <= 1;
    }
  }

  function syncQuickMetaInputs(preset) {
    els.quickSection.value = preset.section || '';
    els.quickPeriod.value = preset.period || '';
    els.quickSubject.value = preset.subject || '';
    els.quickFaculty.value = preset.faculty || '';
  }

  function syncModeButtons(mode) {
    const isAbsent = mode === 'absent';
    els.modePresentBtn.classList.toggle('is-active', !isAbsent);
    els.modePresentBtn.setAttribute('aria-pressed', !isAbsent ? 'true' : 'false');
    els.modeAbsentBtn.classList.toggle('is-active', isAbsent);
    els.modeAbsentBtn.setAttribute('aria-pressed', isAbsent ? 'true' : 'false');

    els.rollInputLabel.textContent = isAbsent ? 'Absent roll numbers' : 'Present roll numbers';
    els.rollInput.placeholder = isAbsent
      ? 'Type or paste ABSENT roll numbers...\n\n3, 14 27-29'
      : 'Type or paste PRESENT roll numbers...\n\n1-8, 12 15 20';
    els.cardModeLabel.textContent = isAbsent ? 'Marked: Absent' : 'Marked: Present';
  }

  function syncDraftInputs() {
    els.date.value = state.draft.date || parser.localDateISO();
    els.rollInput.value = state.draft.input || '';
    els.entryNotes.value = state.draft.notes || '';
    syncModeButtons(state.draft.mode === 'absent' ? 'absent' : 'present');
  }

  function effectiveGroupSize(groupSize, totalCount) {
    if (groupSize === 'auto') {
      if (totalCount <= 20) return 4;
      if (totalCount <= 50) return 5;
      return 10;
    }
    const parsed = Number(groupSize);
    return parsed > 0 ? parsed : 4;
  }

  function condenseRollRange(items) {
    if (!items || !items.length) return '';
    const chunks = [];
    let startIdx = 0;

    while (startIdx < items.length) {
      let endIdx = startIdx;
      while (
        endIdx + 1 < items.length &&
        items[endIdx + 1].roll === items[endIdx].roll + 1
      ) {
        endIdx += 1;
      }

      const runLen = endIdx - startIdx + 1;
      if (runLen >= 3) {
        chunks.push(`${items[startIdx].code}-${items[endIdx].code}`);
      } else {
        for (let i = startIdx; i <= endIdx; i += 1) {
          chunks.push(items[i].code);
        }
      }
      startIdx = endIdx + 1;
    }
    return chunks.join(' ');
  }

  function updateMetaChip(wrapEl, textEl, value) {
    const clean = (value || '').trim();
    if (!clean) {
      wrapEl.hidden = true;
      textEl.textContent = '';
    } else {
      wrapEl.hidden = false;
      textEl.textContent = clean;
    }
  }

  function renderRegister() {
    const preset = getActivePreset();
    const dateVal = els.date.value || '';
    const mode = state.draft.mode === 'absent' ? 'absent' : 'present';
    const notesVal = (els.entryNotes.value || '').trim();

    state.draft.date = dateVal;
    state.draft.input = els.rollInput.value;
    state.draft.notes = els.entryNotes.value;

    lastRoster = parser.buildRoster(preset);
    lastParsed = parser.parseRollInput(els.rollInput.value, lastRoster, mode);

    // Hint text
    if (lastRoster.length > 0) {
      const firstCode = lastRoster[0].code;
      const lastCode = lastRoster[lastRoster.length - 1].code;
      const excludedNote = preset.excludedRolls ? ` Excluded: ${preset.excludedRolls}.` : '';
      els.rollRangeHint.textContent = `Spaces, commas, or ranges (${firstCode}-${lastCode}) work. ${lastRoster.length} active rolls.${excludedNote}`;
    } else {
      els.rollRangeHint.textContent = 'No active rolls in this preset range. Adjust range in Setup.';
    }

    // Card header & metadata
    const sectionLabel = (preset.section || '').trim();
    els.registerSection.textContent = sectionLabel ? `Section ${sectionLabel}` : preset.name;
    if (els.topbarSectionTag) {
      els.topbarSectionTag.textContent = sectionLabel ? `SEC ${sectionLabel}` : (preset.name || 'CLASS');
    }
    els.registerDate.textContent = parser.formatDisplayDate(dateVal);
    updateMetaChip(els.cardSubjectWrap, els.cardSubject, preset.subject);
    updateMetaChip(els.cardFacultyWrap, els.cardFaculty, preset.faculty);
    updateMetaChip(els.cardPeriodWrap, els.cardPeriod, preset.period);
    els.cardModeLabel.textContent = mode === 'absent' ? 'Marked: Absent' : 'Marked: Present';
    els.cardPresetFootnote.textContent = preset.name || 'Default Class';

    if (notesVal) {
      els.cardNotesRow.hidden = false;
      els.cardNotes.textContent = notesVal;
    } else {
      els.cardNotesRow.hidden = true;
      els.cardNotes.textContent = '';
    }

    // Stats
    els.presentCount.textContent = String(lastParsed.presentCount);
    els.absentCount.textContent = String(lastParsed.absentCount);
    els.totalCount.textContent = String(lastParsed.totalCount);
    els.percentage.textContent = `${lastParsed.percentage}%`;
    els.mobileQuickStats.textContent = `${lastParsed.presentCount} / ${lastParsed.totalCount} · ${lastParsed.percentage}%`;
    if (els.topbarQuickStats) {
      els.topbarQuickStats.textContent = `${lastParsed.presentCount}/${lastParsed.totalCount} · ${lastParsed.percentage}%`;
    }
    if (els.footerStatus) {
      const modeText = mode === 'absent' ? 'Absent Mode' : 'Present Mode';
      els.footerStatus.textContent = `${lastParsed.totalCount} Active Rolls · ${modeText} · Local-First`;
    }

    // Grouping & Grid
    const groupSize = effectiveGroupSize(preset.groupSize, lastRoster.length);
    els.cardGroupLabel.textContent =
      preset.groupSize === 'auto' ? `Auto (${groupSize} per group)` : `Groups of ${groupSize}`;
    els.attendanceGrid.classList.toggle('has-names', Boolean(preset.showNames));

    if (lastRoster.length === 0) {
      els.attendanceGrid.innerHTML =
        '<p class="field-hint">No rolls configured. Open Setup &rarr; Class &amp; Roll Range to set a roll range.</p>';
    } else {
      let gridHtml = '';
      for (let i = 0; i < lastRoster.length; i += groupSize) {
        const chunk = lastRoster.slice(i, i + groupSize);
        const rangeTitle =
          chunk.length > 1
            ? `ROLL ${chunk[0].code}\u2013${chunk[chunk.length - 1].code}`
            : `ROLL ${chunk[0].code}`;

        let rowsHtml = '';
        for (let j = 0; j < chunk.length; j += 1) {
          const item = chunk[j];
          const isPresent = lastParsed.presentSet.has(item.roll);
          const statusChar = isPresent ? 'P' : 'A';
          const statusLabel = isPresent ? 'Present' : 'Absent';
          const nextActionLabel = isPresent ? 'mark absent' : 'mark present';
          const nameHtml =
            preset.showNames && item.name
              ? `<span class="roll-name">${escapeHtml(item.name)}</span>`
              : '';
          const ariaLabel = item.name
            ? `Roll ${item.code}, ${item.name}: ${statusLabel}. Click to ${nextActionLabel}.`
            : `Roll ${item.code}: ${statusLabel}. Click to ${nextActionLabel}.`;

          rowsHtml +=
            `<button type="button" class="roll ${isPresent ? 'present' : 'absent'}" ` +
            `data-roll="${item.roll}" aria-pressed="${isPresent ? 'true' : 'false'}" ` +
            `aria-label="${escapeHtml(ariaLabel)}">` +
            `<span class="roll-meta"><span class="roll-number">${escapeHtml(item.code)}</span>${nameHtml}</span>` +
            `<span class="roll-status" aria-hidden="true">${statusChar}</span>` +
            `</button>`;
        }

        gridHtml +=
          `<article class="sequence">` +
          `<div class="sequence-range">${escapeHtml(rangeTitle)}</div>` +
          `<div class="sequence-status">${rowsHtml}</div>` +
          `</article>`;
      }
      els.attendanceGrid.innerHTML = gridHtml;
    }

    // Validation messages
    els.inputFeedback.classList.remove('is-success');
    els.inputFeedback.textContent = (lastParsed.messages || []).join(' ');

    persistState();
  }

  function updateHistoryBadge() {
    const count = Array.isArray(state.history) ? state.history.length : 0;
    const badgeEls = [els.historyCountBadge, els.mobileHistoryBadge];
    badgeEls.forEach((badge) => {
      if (!badge) return;
      if (count > 0) {
        badge.hidden = false;
        badge.textContent = String(count);
      } else {
        badge.hidden = true;
        badge.textContent = '0';
      }
    });
  }

  function openAboutModal() {
    if (!els.aboutModal) return;
    if (els.aboutLocalStats) {
      const pCount = Array.isArray(state.presets) ? state.presets.length : 1;
      const hCount = Array.isArray(state.history) ? state.history.length : 0;
      els.aboutLocalStats.textContent = `${pCount} preset${pCount === 1 ? '' : 's'} · ${hCount} saved log${hCount === 1 ? '' : 's'}`;
    }
    openModal(els.aboutModal, els.closeAboutBtn);
  }

  function buildExportContext() {
    const preset = getActivePreset();
    return {
      branding: state.branding,
      preset,
      institutionName: state.branding.institutionName,
      department: state.branding.department,
      date: state.draft.date || parser.localDateISO(),
      section: preset.section,
      subject: preset.subject,
      faculty: preset.faculty,
      period: preset.period,
      notes: state.draft.notes || '',
    };
  }

  function buildExportOptions() {
    return {
      exportLightCard: Boolean(state.branding.exportLightCard),
      logoState: logoManager.getState(),
    };
  }

  function notifyExportOutcome(result, successLabel) {
    if (!result || !result.ok) {
      showToast((result && result.error) || 'Export failed.', 'error');
      return;
    }
    const hadCustomLogo = Boolean(state.branding.logoUrl);
    if (result.usedMonogramFallback && hadCustomLogo) {
      showToast(`${successLabel} (used monogram fallback because logo host blocks CORS).`);
    } else {
      showToast(successLabel);
    }
  }

  function setButtonsBusy(buttons, busy, busyLabel, originalLabels) {
    buttons.forEach((btn, idx) => {
      if (!btn) return;
      btn.disabled = busy;
      btn.textContent = busy ? busyLabel : originalLabels[idx];
    });
  }

  async function handleExportPng() {
    const btns = [els.pngButton, els.sheetPngBtn];
    const labels = ['PNG', 'Download PNG Image (.png)'];
    setButtonsBusy(btns, true, '...', labels);
    try {
      const preset = getActivePreset();
      const filename = exportMod.buildExportFilename(state.branding, preset, state.draft.date, 'png');
      const res = await exportMod.exportPng(els.exportCard, filename, buildExportOptions());
      notifyExportOutcome(res, 'PNG downloaded');
    } catch (err) {
      showToast(err && err.message ? err.message : 'Could not export PNG.', 'error');
    } finally {
      setButtonsBusy(btns, false, '...', labels);
    }
  }

  async function handleExportPdf() {
    const btns = [els.pdfButton, els.sheetPdfBtn];
    const labels = ['PDF', 'Export A4 PDF (.pdf)'];
    setButtonsBusy(btns, true, '...', labels);
    try {
      const preset = getActivePreset();
      const filename = exportMod.buildExportFilename(state.branding, preset, state.draft.date, 'pdf');
      const res = await exportMod.exportPdf(els.exportCard, filename, buildExportOptions());
      notifyExportOutcome(res, 'PDF downloaded');
    } catch (err) {
      showToast(err && err.message ? err.message : 'Could not export PDF.', 'error');
    } finally {
      setButtonsBusy(btns, false, '...', labels);
    }
  }

  async function handleShare() {
    const btns = [els.shareButton, els.sheetShareBtn];
    const labels = ['Share', 'Share Register Card'];
    setButtonsBusy(btns, true, '...', labels);
    try {
      const ctx = buildExportContext();
      const summaryText = parser.formatSummaryText(ctx, lastRoster, lastParsed);
      const filename = exportMod.buildExportFilename(state.branding, ctx.preset, ctx.date, 'png');
      const opts = {
        ...buildExportOptions(),
        title: `${state.branding.institutionName} Attendance`,
      };
      const res = await exportMod.shareRegister(els.exportCard, filename, summaryText, opts);
      if (res && res.ok) {
        const msg = res.method === 'share' ? 'Shared attendance register' : 'PNG downloaded for sharing';
        notifyExportOutcome(res, msg);
      } else if (res && res.cancelled) {
        showToast('Share cancelled');
      } else {
        showToast((res && res.error) || 'Share failed.', 'error');
      }
    } catch (err) {
      showToast(err && err.message ? err.message : 'Could not share register.', 'error');
    } finally {
      setButtonsBusy(btns, false, '...', labels);
    }
  }

  async function handleCopyText() {
    try {
      const ctx = buildExportContext();
      const summaryText = parser.formatSummaryText(ctx, lastRoster, lastParsed);
      const res = await exportMod.copySummaryText(summaryText);
      if (res === false || (res && res.ok === false)) {
        showToast((res && res.error) || 'Could not copy summary text.', 'error');
      } else {
        showToast('Attendance summary copied');
      }
    } catch (err) {
      showToast(err && err.message ? err.message : 'Copy failed.', 'error');
    }
  }

  function handleExportCsv() {
    try {
      const ctx = buildExportContext();
      const filename = exportMod.buildExportFilename(state.branding, ctx.preset, ctx.date, 'csv');
      const res = exportMod.exportCsv(ctx, lastRoster, lastParsed, filename);
      if (res && res.ok === false) {
        showToast(res.error || 'CSV export failed.', 'error');
      } else {
        showToast('CSV exported');
      }
    } catch (err) {
      showToast(err && err.message ? err.message : 'CSV export failed.', 'error');
    }
  }

  function handlePrint() {
    exportMod.printRegister();
  }

  function handleSaveEntry() {
    const preset = getActivePreset();
    const record = {
      date: state.draft.date || parser.localDateISO(),
      presetId: preset.id,
      presetName: preset.name,
      section: preset.section,
      subject: preset.subject,
      faculty: preset.faculty,
      period: preset.period,
      mode: state.draft.mode === 'absent' ? 'absent' : 'present',
      input: els.rollInput.value,
      notes: (els.entryNotes.value || '').trim(),
      presentCount: lastParsed ? lastParsed.presentCount : 0,
      absentCount: lastParsed ? lastParsed.absentCount : 0,
      totalCount: lastParsed ? lastParsed.totalCount : lastRoster.length,
      percentage: lastParsed ? lastParsed.percentage : 0,
      updatedAt: new Date().toISOString(),
    };

    state = store.saveHistoryRecord(state, record);
    persistState();
    updateHistoryBadge();
    if (!els.historyModal.hidden) {
      renderHistoryList();
    }
    showToast('Attendance saved to history');
  }

  function updateQuickPresetField(field, value) {
    const active = getActivePreset();
    const updated = config.sanitizePreset({ ...active, [field]: value });
    state = store.upsertPreset(state, updated);
    populatePresetSelects();
    syncSetupPresetFields(updated);
    updateShareLinkPreview();
    renderRegister();
  }

  function setMobileView(view) {
    const target = view === 'register' ? 'register' : 'entry';
    els.mainWorkspace.dataset.mobileView = target;
    if (els.navEntryBtn) {
      const active = target === 'entry';
      els.navEntryBtn.classList.toggle('is-active', active);
      if (active) els.navEntryBtn.setAttribute('aria-current', 'page');
      else els.navEntryBtn.removeAttribute('aria-current');
    }
    if (els.navRegisterBtn) {
      const active = target === 'register';
      els.navRegisterBtn.classList.toggle('is-active', active);
      if (active) els.navRegisterBtn.setAttribute('aria-current', 'page');
      else els.navRegisterBtn.removeAttribute('aria-current');
    }
  }

  /* ---------- Setup Modal & Tabs ---------- */

  function populateSetupFields() {
    const b = state.branding;
    els.setupInstitution.value = b.institutionName || '';
    els.setupDepartment.value = b.department || '';
    els.setupLogoUrl.value = b.logoUrl || '';
    els.setupTheme.value = normalizeThemeChoice(b.theme || 'auto');
    els.setupAccentColor.value = b.accentColor || '#ea580c';
    els.setupAccentHex.value = b.accentColor || '#ea580c';
    els.setupExportLightCard.checked = Boolean(b.exportLightCard);
    renderAccentSwatches();

    populatePresetSelects();
    syncSetupPresetFields(getActivePreset());
    updateShareLinkPreview();
    refreshLogo();
    renderLogoStatus(logoManager.getState());
    els.shareBackupFeedback.textContent = '';
    els.shareBackupFeedback.classList.remove('is-success');
  }

  function syncSetupPresetFields(preset) {
    els.setupPresetName.value = preset.name || '';
    els.setupSection.value = preset.section || '';
    els.setupSubject.value = preset.subject || '';
    els.setupFaculty.value = preset.faculty || '';
    els.setupPeriod.value = preset.period || '';
    els.setupGroupSize.value = String(preset.groupSize || 4);
    els.setupStartRoll.value = String(preset.startRoll);
    els.setupEndRoll.value = String(preset.endRoll);
    els.setupPrefix.value = preset.prefix || '';
    els.setupZeroPad.value = String(preset.zeroPad || 0);
    els.setupExcludedRolls.value = preset.excludedRolls || '';
    els.setupShowNames.checked = Boolean(preset.showNames);
    els.setupRosterText.value = preset.rosterText || '';
    updateSetupRosterPreview(preset);
  }

  function updateSetupRosterPreview(preset) {
    const roster = parser.buildRoster(preset);
    if (roster.length > 0) {
      els.setupRosterPreview.textContent = `${roster.length} active rolls (${roster[0].code} \u2013 ${roster[roster.length - 1].code})`;
    } else {
      els.setupRosterPreview.textContent = '0 active rolls (check start/end/excluded rolls)';
    }

    const namedCount = roster.filter((item) => Boolean(item.name)).length;
    els.setupRosterNameCount.textContent = `${namedCount} of ${roster.length} rolls named`;
  }

  function readPresetFromSetupForm(existingPreset) {
    const rawGroup = els.setupGroupSize.value;
    const groupSize = rawGroup === 'auto' ? 'auto' : Number(rawGroup);
    const rawStart = els.setupStartRoll.value.trim();
    const rawEnd = els.setupEndRoll.value.trim();
    const rawPad = els.setupZeroPad.value.trim();
    return config.sanitizePreset({
      ...existingPreset,
      name: els.setupPresetName.value.trim() || existingPreset.name || 'Class',
      section: els.setupSection.value.trim(),
      subject: els.setupSubject.value.trim(),
      faculty: els.setupFaculty.value.trim(),
      period: els.setupPeriod.value.trim(),
      groupSize,
      startRoll: rawStart === '' ? existingPreset.startRoll : rawStart,
      endRoll: rawEnd === '' ? existingPreset.endRoll : rawEnd,
      prefix: els.setupPrefix.value.trim(),
      zeroPad: rawPad === '' ? existingPreset.zeroPad : rawPad,
      excludedRolls: els.setupExcludedRolls.value.trim(),
      showNames: els.setupShowNames.checked,
      rosterText: els.setupRosterText.value,
    });
  }

  function applySetupPresetEdits(showSavedToast = false, syncFields = false) {
    const current = getActivePreset();
    const updated = readPresetFromSetupForm(current);
    state = store.upsertPreset(state, updated);
    state.activePresetId = updated.id;
    populatePresetSelects();
    syncQuickMetaInputs(updated);
    if (syncFields) {
      syncSetupPresetFields(updated);
    } else {
      updateSetupRosterPreview(updated);
    }
    updateShareLinkPreview();
    renderRegister();
    if (showSavedToast) {
      showToast(`Saved preset "${updated.name}"`);
    }
  }

  function updateShareLinkPreview() {
    if (!els.shareLinkPreview) return;
    const token = config.encodeShareConfig(state.branding, getActivePreset());
    try {
      const base =
        window.location.origin && window.location.origin !== 'null'
          ? `${window.location.origin}${window.location.pathname}`
          : window.location.href.split('?')[0].split('#')[0];
      els.shareLinkPreview.value = `${base}?cfg=${token}`;
    } catch {
      els.shareLinkPreview.value = `?cfg=${token}`;
    }
  }

  function switchSetupTab(tabName) {
    els.tabBtns.forEach((btn) => {
      const active = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    Object.entries(els.tabPanels).forEach(([name, panel]) => {
      if (panel) panel.hidden = name !== tabName;
    });
    if (tabName === 'share') {
      updateShareLinkPreview();
    }
  }

  function handleLogoUrlChange(immediate) {
    const raw = els.setupLogoUrl.value;
    if (!raw.trim()) {
      state.branding = config.sanitizeBranding({ ...state.branding, logoUrl: '' });
      persistState();
      refreshLogo();
      updateShareLinkPreview();
      return;
    }

    const check = config.isValidLogoUrl(raw);
    if (!check.valid) {
      els.setupLogoCorsBadge.className = 'cors-badge is-error';
      els.setupLogoCorsBadge.textContent = 'Invalid URL';
      els.setupLogoHint.textContent = check.reason || 'Use a valid http:// or https:// image URL.';
      // Keep monogram fallback live while invalid URL is typed
      logoManager.loadLogo('', state.branding.institutionName, state.branding.accentColor, getLogoTargets());
      return;
    }

    const applyValidUrl = () => {
      state.branding = config.sanitizeBranding({ ...state.branding, logoUrl: check.url });
      persistState();
      refreshLogo();
      updateShareLinkPreview();
    };

    if (immediate) {
      window.clearTimeout(logoDebounceTimer);
      applyValidUrl();
    } else {
      window.clearTimeout(logoDebounceTimer);
      logoDebounceTimer = window.setTimeout(applyValidUrl, 380);
    }
  }

  function applyBrandingFieldUpdate() {
    state.branding = config.sanitizeBranding({
      ...state.branding,
      institutionName: els.setupInstitution.value.trim() || config.DEFAULT_BRANDING.institutionName,
      department: els.setupDepartment.value.trim(),
      theme: els.setupTheme.value,
      accentColor: els.setupAccentColor.value,
      exportLightCard: els.setupExportLightCard.checked,
    });
    persistState();
    applyBrandingUI();
    updateShareLinkPreview();
  }

  /* ---------- History Drawer ---------- */

  function renderHistoryList() {
    const query = (els.historySearch.value || '').trim().toLowerCase();
    const dateFilter = els.historyDateFilter.value || '';
    const records = Array.isArray(state.history) ? state.history : [];

    const filtered = records.filter((rec) => {
      if (dateFilter && rec.date !== dateFilter) return false;
      if (!query) return true;
      const haystack = [
        rec.date,
        rec.presetName,
        rec.section,
        rec.subject,
        rec.faculty,
        rec.period,
        rec.notes,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });

    els.historyList.innerHTML = '';
    els.historyEmpty.hidden = filtered.length > 0;

    filtered.forEach((rec) => {
      const card = document.createElement('article');
      card.className = 'history-item';

      const subParts = [
        rec.section ? `Section ${rec.section}` : rec.presetName || 'Class',
        rec.subject || '',
        rec.faculty || '',
        rec.period || '',
      ].filter(Boolean);

      const notesHtml = rec.notes
        ? `<p class="history-item-notes">${escapeHtml(rec.notes)}</p>`
        : '';

      card.innerHTML =
        `<div class="history-item-top">` +
        `<div>` +
        `<div class="history-item-date">${escapeHtml(parser.formatDisplayDate(rec.date))}</div>` +
        `<p class="history-item-sub">${escapeHtml(subParts.join(' · '))}</p>` +
        `</div>` +
        `<span class="history-stat-pill">${Number(rec.presentCount) || 0} / ${Number(rec.totalCount) || 0} · ${Number(rec.percentage) || 0}%</span>` +
        `</div>` +
        notesHtml +
        `<div class="history-item-actions">` +
        `<button type="button" class="secondary-button btn-sm" data-history-action="load" data-history-id="${escapeHtml(rec.id)}">Load</button>` +
        `<button type="button" class="danger-button btn-sm" data-history-action="delete" data-history-id="${escapeHtml(rec.id)}">Delete</button>` +
        `</div>`;

      els.historyList.appendChild(card);
    });
  }

  function loadHistoryRecord(id) {
    const rec = (state.history || []).find((item) => item.id === id);
    if (!rec) return;

    const matchingPreset = state.presets.find((p) => p.id === rec.presetId);
    if (matchingPreset) {
      state.activePresetId = matchingPreset.id;
      const synced = config.sanitizePreset({
        ...matchingPreset,
        section: rec.section != null ? rec.section : matchingPreset.section,
        subject: rec.subject != null ? rec.subject : matchingPreset.subject,
        faculty: rec.faculty != null ? rec.faculty : matchingPreset.faculty,
        period: rec.period != null ? rec.period : matchingPreset.period,
      });
      state = store.upsertPreset(state, synced);
    }

    state.draft = {
      date: rec.date || parser.localDateISO(),
      mode: rec.mode === 'absent' ? 'absent' : 'present',
      input: rec.input || '',
      notes: rec.notes || '',
    };

    populatePresetSelects();
    syncQuickMetaInputs(getActivePreset());
    syncDraftInputs();
    renderRegister();
    closeModal(els.historyModal);
    showToast(`Loaded ${parser.formatDisplayDate(rec.date)}`);
  }

  /* ---------- Accessible Dialog Helpers ---------- */

  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.closest('[hidden]') && el.getClientRects().length > 0);
  }

  function openModal(modalEl, focusTarget) {
    if (!modalEl) return;
    if (activeModalEl && activeModalEl !== modalEl) {
      activeModalEl.hidden = true;
    }
    lastFocusedEl = document.activeElement;
    activeModalEl = modalEl;
    modalEl.hidden = false;
    document.body.style.overflow = 'hidden';

    window.requestAnimationFrame(() => {
      const target = focusTarget || getFocusableElements(modalEl)[0];
      if (target && typeof target.focus === 'function') {
        target.focus();
      }
    });
  }

  function closeModal(modalEl) {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    if (activeModalEl === modalEl) {
      activeModalEl = null;
    }
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  }

  let paletteFiltered = [];
  let paletteSelectedIdx = 0;

  function closeExportDropdown() {
    if (!els.exportDropdown || els.exportDropdown.hidden) return;
    els.exportDropdown.hidden = true;
    if (els.exportMenuBtn) {
      els.exportMenuBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function setStudioTheme(nextTheme) {
    state.branding = config.sanitizeBranding({ ...state.branding, theme: nextTheme });
    if (els.setupTheme) {
      els.setupTheme.value = normalizeThemeChoice(nextTheme);
    }
    persistState();
    applyBrandingUI();
  }

  function getPaletteCommands() {
    return [
      { id: 'save-entry', category: 'Register', label: 'Save Current Attendance to History', run: handleSaveEntry },
      {
        id: 'toggle-mode',
        category: 'Entry',
        label: state.draft.mode === 'absent' ? 'Switch Mode: Mark Present' : 'Switch Mode: Mark Absent',
        run: () => {
          const nextMode = state.draft.mode === 'absent' ? 'present' : 'absent';
          state.draft.mode = nextMode;
          syncModeButtons(nextMode);
          renderRegister();
        },
      },
      { id: 'all-present', category: 'Entry', label: 'Mark All Active Rolls Present', run: () => els.allPresentBtn.click() },
      { id: 'clear-entry', category: 'Entry', label: 'Clear Roll Input', run: () => els.clearButton.click() },
      { id: 'export-png', category: 'Export', label: 'Download Register as PNG (.png)', run: handleExportPng },
      { id: 'export-pdf', category: 'Export', label: 'Export Register as A4 PDF (.pdf)', run: handleExportPdf },
      { id: 'export-share', category: 'Export', label: 'Share Register Card', run: handleShare },
      { id: 'export-copy', category: 'Export', label: 'Copy WhatsApp / Summary Text', run: handleCopyText },
      { id: 'export-csv', category: 'Export', label: 'Export Roster as CSV (.csv)', run: handleExportCsv },
      { id: 'export-print', category: 'Export', label: 'Print / Save Sheet as PDF', run: handlePrint },
      {
        id: 'open-setup',
        category: 'Studio',
        label: 'Open Institution Setup & Logo Branding',
        run: () => {
          populateSetupFields();
          openModal(els.setupModal, els.tabBtns[0]);
        },
      },
      {
        id: 'open-history',
        category: 'Studio',
        label: 'Open Attendance History Drawer',
        run: () => {
          renderHistoryList();
          openModal(els.historyModal, els.historySearch);
        },
      },
      {
        id: 'open-about',
        category: 'Studio',
        label: 'About UniRoll & Crystal Studio Labs',
        run: openAboutModal,
      },
      { id: 'theme-auto', category: 'Theme', label: 'Theme: Auto (Follow System)', run: () => setStudioTheme('auto') },
      { id: 'theme-light', category: 'Theme', label: 'Theme: White (Light)', run: () => setStudioTheme('light') },
      { id: 'theme-dark', category: 'Theme', label: 'Theme: Black (Dark)', run: () => setStudioTheme('dark') },
    ];
  }

  function renderPaletteItems() {
    if (!els.paletteList) return;
    const query = (els.paletteInput ? els.paletteInput.value : '').trim().toLowerCase();
    const commands = getPaletteCommands();
    paletteFiltered = query
      ? commands.filter((c) => `${c.category} ${c.label}`.toLowerCase().includes(query))
      : commands;
    if (paletteSelectedIdx >= paletteFiltered.length) {
      paletteSelectedIdx = Math.max(0, paletteFiltered.length - 1);
    }

    els.paletteList.innerHTML = '';
    if (!paletteFiltered.length) {
      const empty = document.createElement('div');
      empty.className = 'palette-empty';
      empty.textContent = 'No matching commands.';
      els.paletteList.appendChild(empty);
      return;
    }

    paletteFiltered.forEach((cmd, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `palette-item${idx === paletteSelectedIdx ? ' is-selected' : ''}`;
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', idx === paletteSelectedIdx ? 'true' : 'false');
      btn.dataset.paletteIdx = String(idx);

      const labelSpan = document.createElement('span');
      labelSpan.textContent = cmd.label;

      const catSpan = document.createElement('span');
      catSpan.className = 'palette-item-cat';
      catSpan.textContent = cmd.category;

      btn.appendChild(labelSpan);
      btn.appendChild(catSpan);
      els.paletteList.appendChild(btn);
    });
  }

  function openCommandPalette() {
    if (!els.commandPaletteModal) return;
    closeExportDropdown();
    if (els.paletteInput) els.paletteInput.value = '';
    paletteSelectedIdx = 0;
    renderPaletteItems();
    openModal(els.commandPaletteModal, els.paletteInput);
  }

  function runPaletteCommand(idx) {
    const cmd = paletteFiltered[idx];
    if (!cmd) return;
    closeModal(els.commandPaletteModal);
    cmd.run();
  }

  function handleGlobalKeydown(e) {
    if (splashCtrl && splashCtrl.isVisible()) {
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (activeModalEl === els.commandPaletteModal) {
        closeModal(els.commandPaletteModal);
      } else {
        openCommandPalette();
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      handleSaveEntry();
      return;
    }
    if (e.key === 'Escape' && els.exportDropdown && !els.exportDropdown.hidden) {
      closeExportDropdown();
      return;
    }
    if (!activeModalEl) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal(activeModalEl);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = getFocusableElements(activeModalEl);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  /* ---------- Shared Config Banner & URL Actions ---------- */

  function stripShareTokenFromUrl() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('cfg');
      if (url.hash && url.hash.includes('cfg=')) {
        url.hash = '';
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch {
      /* Ignore URL replacement errors under file:// or sandboxed origins. */
    }
  }

  function checkSharedLinkOnLoad() {
    const rawParam = window.location.search || window.location.hash;
    if (!rawParam) return;

    const decoded = config.decodeShareConfig(rawParam);
    if (!decoded) return;

    pendingShare = decoded;
    const inst = decoded.branding.institutionName || 'Institution';
    const cls = decoded.preset.name || 'Class';
    const sec = decoded.preset.section ? ` · Section ${decoded.preset.section}` : '';
    els.shareImportSummary.textContent =
      `Apply shared setup for ${inst} — ${cls}${sec} (Rolls ${decoded.preset.startRoll}–${decoded.preset.endRoll})?`;
    els.shareImportBanner.hidden = false;
  }

  function applyPendingShare() {
    if (!pendingShare) return;
    state.branding = config.sanitizeBranding(pendingShare.branding);
    const uniqueId = createPresetId();
    const sharedPreset = config.sanitizePreset({
      ...pendingShare.preset,
      id: uniqueId,
    });
    state = store.upsertPreset(state, sharedPreset);
    state.activePresetId = sharedPreset.id;
    persistState();

    pendingShare = null;
    els.shareImportBanner.hidden = true;
    stripShareTokenFromUrl();

    applyBrandingUI();
    populatePresetSelects();
    syncQuickMetaInputs(getActivePreset());
    syncSetupPresetFields(getActivePreset());
    updateShareLinkPreview();
    renderRegister();
    showToast('Shared setup applied');
  }

  /* ---------- Event Wiring ---------- */

  function wireEvents() {
    // Topbar actions
    els.presetSelect.addEventListener('change', () => {
      state.activePresetId = els.presetSelect.value;
      const preset = getActivePreset();
      syncQuickMetaInputs(preset);
      populatePresetSelects();
      syncSetupPresetFields(preset);
      renderRegister();
    });

    els.themeButton.addEventListener('click', () => {
      const current = normalizeThemeChoice(state.branding.theme);
      const next = THEME_ORDER[(THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length];
      setStudioTheme(next);
    });

    if (els.aboutButton) {
      els.aboutButton.addEventListener('click', openAboutModal);
    }
    if (els.footerAboutBtn) {
      els.footerAboutBtn.addEventListener('click', openAboutModal);
    }
    if (els.aboutModal) {
      els.closeAboutBtn.addEventListener('click', () => closeModal(els.aboutModal));
      els.aboutDoneBtn.addEventListener('click', () => closeModal(els.aboutModal));
      els.aboutModal.addEventListener('click', (e) => {
        if (e.target === els.aboutModal) closeModal(els.aboutModal);
      });
    }

    if (els.paletteButton) {
      els.paletteButton.addEventListener('click', openCommandPalette);
    }

    if (els.exportMenuBtn && els.exportDropdown) {
      els.exportMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextOpen = els.exportDropdown.hidden;
        els.exportDropdown.hidden = !nextOpen;
        els.exportMenuBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.export-menu-wrap')) {
          closeExportDropdown();
        }
      });
      if (els.menuPngBtn) els.menuPngBtn.addEventListener('click', () => { closeExportDropdown(); handleExportPng(); });
      if (els.menuPdfBtn) els.menuPdfBtn.addEventListener('click', () => { closeExportDropdown(); handleExportPdf(); });
      if (els.menuShareBtn) els.menuShareBtn.addEventListener('click', () => { closeExportDropdown(); handleShare(); });
      if (els.menuCopyBtn) els.menuCopyBtn.addEventListener('click', () => { closeExportDropdown(); handleCopyText(); });
      if (els.menuCsvBtn) els.menuCsvBtn.addEventListener('click', () => { closeExportDropdown(); handleExportCsv(); });
      if (els.menuPrintBtn) els.menuPrintBtn.addEventListener('click', () => { closeExportDropdown(); handlePrint(); });
    }

    if (els.commandPaletteModal) {
      els.closePaletteBtn.addEventListener('click', () => closeModal(els.commandPaletteModal));
      els.commandPaletteModal.addEventListener('click', (e) => {
        if (e.target === els.commandPaletteModal) closeModal(els.commandPaletteModal);
      });
      els.paletteInput.addEventListener('input', () => {
        paletteSelectedIdx = 0;
        renderPaletteItems();
      });
      els.paletteInput.addEventListener('keydown', (e) => {
        if (!paletteFiltered.length) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          paletteSelectedIdx = (paletteSelectedIdx + 1) % paletteFiltered.length;
          renderPaletteItems();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          paletteSelectedIdx = (paletteSelectedIdx - 1 + paletteFiltered.length) % paletteFiltered.length;
          renderPaletteItems();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          runPaletteCommand(paletteSelectedIdx);
        }
      });
      els.paletteList.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-palette-idx]');
        if (!btn) return;
        runPaletteCommand(Number(btn.dataset.paletteIdx));
      });
    }

    els.setupButton.addEventListener('click', () => {
      populateSetupFields();
      openModal(els.setupModal, els.tabBtns[0]);
    });

    els.historyButton.addEventListener('click', () => {
      renderHistoryList();
      openModal(els.historyModal, els.historySearch);
    });

    els.installButton.addEventListener('click', async () => {
      if (!pwaCtrl || typeof pwaCtrl.promptInstall !== 'function') return;
      await pwaCtrl.promptInstall();
    });

    // Banners
    els.applyShareBtn.addEventListener('click', applyPendingShare);
    els.dismissShareBtn.addEventListener('click', () => {
      pendingShare = null;
      els.shareImportBanner.hidden = true;
      stripShareTokenFromUrl();
    });

    els.dismissIosBtn.addEventListener('click', () => {
      els.iosInstallBanner.hidden = true;
      try {
        localStorage.setItem(IOS_HINT_DISMISSED_KEY, '1');
      } catch {
        /* Storage may be unavailable in private browsing. */
      }
    });

    // Mobile bottom navigation menu & action sheets
    if (els.mobileQuickSaveBtn) {
      els.mobileQuickSaveBtn.addEventListener('click', handleSaveEntry);
    }
    if (els.navEntryBtn) {
      els.navEntryBtn.addEventListener('click', () => setMobileView('entry'));
    }
    if (els.navRegisterBtn) {
      els.navRegisterBtn.addEventListener('click', () => setMobileView('register'));
    }
    if (els.navExportBtn && els.mobileExportSheet) {
      els.navExportBtn.addEventListener('click', () => openModal(els.mobileExportSheet, els.sheetSaveBtn));
    }
    if (els.navHistoryBtn) {
      els.navHistoryBtn.addEventListener('click', () => {
        renderHistoryList();
        openModal(els.historyModal, els.historySearch);
      });
    }
    if (els.navMenuBtn && els.mobileMenuSheet) {
      els.navMenuBtn.addEventListener('click', () => openModal(els.mobileMenuSheet, els.sheetSetupBtn));
    }

    if (els.mobileExportSheet) {
      els.closeExportSheetBtn.addEventListener('click', () => closeModal(els.mobileExportSheet));
      els.mobileExportSheet.addEventListener('click', (e) => {
        if (e.target === els.mobileExportSheet) closeModal(els.mobileExportSheet);
      });
      els.sheetSaveBtn.addEventListener('click', () => { closeModal(els.mobileExportSheet); handleSaveEntry(); });
      els.sheetPngBtn.addEventListener('click', () => { closeModal(els.mobileExportSheet); handleExportPng(); });
      els.sheetPdfBtn.addEventListener('click', () => { closeModal(els.mobileExportSheet); handleExportPdf(); });
      els.sheetShareBtn.addEventListener('click', () => { closeModal(els.mobileExportSheet); handleShare(); });
      els.sheetCopyBtn.addEventListener('click', () => { closeModal(els.mobileExportSheet); handleCopyText(); });
      els.sheetCsvBtn.addEventListener('click', () => { closeModal(els.mobileExportSheet); handleExportCsv(); });
      els.sheetPrintBtn.addEventListener('click', () => { closeModal(els.mobileExportSheet); handlePrint(); });
    }

    if (els.mobileMenuSheet) {
      els.closeMenuSheetBtn.addEventListener('click', () => closeModal(els.mobileMenuSheet));
      els.mobileMenuSheet.addEventListener('click', (e) => {
        if (e.target === els.mobileMenuSheet) closeModal(els.mobileMenuSheet);
      });
      els.sheetSetupBtn.addEventListener('click', () => {
        closeModal(els.mobileMenuSheet);
        populateSetupFields();
        openModal(els.setupModal, els.tabBtns[0]);
      });
      els.sheetThemeBtn.addEventListener('click', () => {
        const current = normalizeThemeChoice(state.branding.theme);
        const next = THEME_ORDER[(THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length];
        setStudioTheme(next);
      });
      els.sheetAboutBtn.addEventListener('click', () => {
        closeModal(els.mobileMenuSheet);
        openAboutModal();
      });
      els.sheetPaletteBtn.addEventListener('click', () => {
        closeModal(els.mobileMenuSheet);
        openCommandPalette();
      });
      els.sheetInstallBtn.addEventListener('click', async () => {
        closeModal(els.mobileMenuSheet);
        if (!pwaCtrl || typeof pwaCtrl.promptInstall !== 'function') return;
        await pwaCtrl.promptInstall();
      });
    }

    // Entry Panel inputs
    els.date.addEventListener('change', renderRegister);
    els.rollInput.addEventListener('input', renderRegister);
    els.entryNotes.addEventListener('input', renderRegister);

    els.quickSection.addEventListener('input', () => updateQuickPresetField('section', els.quickSection.value));
    els.quickPeriod.addEventListener('input', () => updateQuickPresetField('period', els.quickPeriod.value));
    els.quickSubject.addEventListener('input', () => updateQuickPresetField('subject', els.quickSubject.value));
    els.quickFaculty.addEventListener('input', () => updateQuickPresetField('faculty', els.quickFaculty.value));

    els.modePresentBtn.addEventListener('click', () => {
      state.draft.mode = 'present';
      syncModeButtons('present');
      renderRegister();
    });

    els.modeAbsentBtn.addEventListener('click', () => {
      state.draft.mode = 'absent';
      syncModeButtons('absent');
      renderRegister();
    });

    els.allPresentBtn.addEventListener('click', () => {
      if (state.draft.mode === 'absent') {
        els.rollInput.value = '';
      } else {
        els.rollInput.value = condenseRollRange(lastRoster);
      }
      renderRegister();
    });

    els.sampleButton.addEventListener('click', () => {
      if (!lastRoster.length) return;
      if (state.draft.mode === 'absent') {
        const sampleIndices = [1, 4, 9].filter((idx) => idx < lastRoster.length);
        const picks = sampleIndices.length
          ? sampleIndices.map((idx) => lastRoster[idx])
          : [lastRoster[0]];
        els.rollInput.value = condenseRollRange(picks);
      } else {
        const sampleIndices = [0, 1, 3, 4, 5, 6, 7, 11, 14].filter((idx) => idx < lastRoster.length);
        const picks = sampleIndices.length
          ? sampleIndices.map((idx) => lastRoster[idx])
          : lastRoster.slice(0, Math.min(4, lastRoster.length));
        els.rollInput.value = condenseRollRange(picks);
      }
      renderRegister();
    });

    els.clearButton.addEventListener('click', () => {
      els.rollInput.value = '';
      renderRegister();
    });

    els.updateButton.addEventListener('click', renderRegister);
    els.saveEntryBtn.addEventListener('click', handleSaveEntry);

    // Interactive grid delegation
    els.attendanceGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('button.roll[data-roll]');
      if (!btn) return;
      const rollNum = Number(btn.dataset.roll);
      if (!Number.isFinite(rollNum)) return;
      const currentlyEntered = lastParsed ? lastParsed.enteredSet.has(rollNum) : false;
      els.rollInput.value = parser.toggleRollInText(
        els.rollInput.value,
        rollNum,
        lastRoster,
        currentlyEntered
      );
      renderRegister();
    });

    // Desktop Export Toolbar
    els.pngButton.addEventListener('click', handleExportPng);
    els.pdfButton.addEventListener('click', handleExportPdf);
    els.shareButton.addEventListener('click', handleShare);
    els.copyButton.addEventListener('click', handleCopyText);
    els.csvButton.addEventListener('click', handleExportCsv);
    els.printButton.addEventListener('click', handlePrint);

    // Setup Modal controls
    els.closeSetupBtn.addEventListener('click', () => closeModal(els.setupModal));
    els.setupDoneBtn.addEventListener('click', () => closeModal(els.setupModal));
    els.setupModal.addEventListener('click', (e) => {
      if (e.target === els.setupModal) closeModal(els.setupModal);
    });

    els.tabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => switchSetupTab(btn.dataset.tab));
      btn.addEventListener('keydown', (e) => {
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % els.tabBtns.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + els.tabBtns.length) % els.tabBtns.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = els.tabBtns.length - 1;
        if (nextIdx >= 0) {
          e.preventDefault();
          const target = els.tabBtns[nextIdx];
          switchSetupTab(target.dataset.tab);
          target.focus();
        }
      });
    });

    // Setup Tab 1: Branding & Logo
    els.setupInstitution.addEventListener('input', applyBrandingFieldUpdate);
    els.setupDepartment.addEventListener('input', applyBrandingFieldUpdate);
    els.setupTheme.addEventListener('change', applyBrandingFieldUpdate);
    els.setupExportLightCard.addEventListener('change', applyBrandingFieldUpdate);

    els.setupLogoUrl.addEventListener('input', () => handleLogoUrlChange(false));
    els.setupLogoUrl.addEventListener('change', () => handleLogoUrlChange(true));
    els.setupLogoClear.addEventListener('click', () => {
      els.setupLogoUrl.value = '';
      handleLogoUrlChange(true);
    });

    els.setupAccentColor.addEventListener('input', () => {
      els.setupAccentHex.value = els.setupAccentColor.value;
      applyBrandingFieldUpdate();
    });

    els.setupAccentHex.addEventListener('input', () => {
      const hex = els.setupAccentHex.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
        els.setupAccentColor.value = hex;
        applyBrandingFieldUpdate();
      }
    });

    els.setupAccentSwatches.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-accent]');
      if (!btn) return;
      const hex = btn.dataset.accent;
      els.setupAccentColor.value = hex;
      els.setupAccentHex.value = hex;
      applyBrandingFieldUpdate();
    });

    // Setup Tab 2 & 3: Class & Roster
    els.setupPresetSelect.addEventListener('change', () => {
      state.activePresetId = els.setupPresetSelect.value;
      const preset = getActivePreset();
      populatePresetSelects();
      syncQuickMetaInputs(preset);
      syncSetupPresetFields(preset);
      updateShareLinkPreview();
      renderRegister();
    });

    [
      els.setupPresetName,
      els.setupSection,
      els.setupSubject,
      els.setupFaculty,
      els.setupPeriod,
      els.setupPrefix,
      els.setupExcludedRolls,
      els.setupRosterText,
    ].forEach((input) => {
      input.addEventListener('input', () => applySetupPresetEdits(false));
    });

    [
      els.setupGroupSize,
      els.setupStartRoll,
      els.setupEndRoll,
      els.setupZeroPad,
      els.setupShowNames,
    ].forEach((input) => {
      input.addEventListener('change', () => applySetupPresetEdits(false, true));
    });

    [els.setupStartRoll, els.setupEndRoll, els.setupZeroPad].forEach((input) => {
      input.addEventListener('input', () => {
        if (input.value.trim() !== '') applySetupPresetEdits(false, false);
      });
    });

    els.presetSaveBtn.addEventListener('click', () => applySetupPresetEdits(true, true));

    els.presetNewBtn.addEventListener('click', () => {
      const newPreset = config.sanitizePreset({
        ...config.DEFAULT_PRESET,
        id: createPresetId(),
        name: `Class ${state.presets.length + 1}`,
        section: '',
      });
      state = store.upsertPreset(state, newPreset);
      state.activePresetId = newPreset.id;
      persistState();
      populatePresetSelects();
      syncQuickMetaInputs(newPreset);
      syncSetupPresetFields(newPreset);
      updateShareLinkPreview();
      renderRegister();
      els.setupPresetName.focus();
      showToast('Created new class preset');
    });

    els.presetDuplicateBtn.addEventListener('click', () => {
      const active = getActivePreset();
      const copy = config.sanitizePreset({
        ...active,
        id: createPresetId(),
        name: `${active.name} (Copy)`,
      });
      state = store.upsertPreset(state, copy);
      state.activePresetId = copy.id;
      persistState();
      populatePresetSelects();
      syncQuickMetaInputs(copy);
      syncSetupPresetFields(copy);
      updateShareLinkPreview();
      renderRegister();
      showToast(`Duplicated "${active.name}"`);
    });

    els.presetDeleteBtn.addEventListener('click', () => {
      if (state.presets.length <= 1) {
        showToast('At least one class preset must remain.', 'error');
        return;
      }
      const active = getActivePreset();
      state = store.deletePreset(state, active.id);
      persistState();
      const nextActive = getActivePreset();
      populatePresetSelects();
      syncQuickMetaInputs(nextActive);
      syncSetupPresetFields(nextActive);
      updateShareLinkPreview();
      renderRegister();
      showToast(`Deleted "${active.name}"`);
    });

    // Setup Tab 4: Share & Backup
    els.copyShareLinkBtn.addEventListener('click', async () => {
      updateShareLinkPreview();
      const urlText = els.shareLinkPreview.value;
      try {
        const res = await exportMod.copySummaryText(urlText);
        if (res === false || (res && res.ok === false)) {
          showToast((res && res.error) || 'Could not copy setup link.', 'error');
        } else {
          showToast('Shareable setup link copied');
        }
      } catch {
        showToast('Could not copy setup link.', 'error');
      }
    });

    els.downloadBackupBtn.addEventListener('click', () => {
      try {
        const json = store.exportBackupJson(state);
        const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `uniroll-backup-${parser.localDateISO()}.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        showToast('JSON backup downloaded');
      } catch {
        showToast('Failed to export JSON backup.', 'error');
      }
    });

    els.restoreBackupBtn.addEventListener('click', () => {
      const raw = els.restoreJsonInput.value.trim();
      if (!raw) {
        els.shareBackupFeedback.classList.remove('is-success');
        els.shareBackupFeedback.textContent = 'Paste a valid UniRoll JSON backup first.';
        return;
      }
      const res = store.importBackupJson(state, raw);
      if (!res || !res.ok) {
        els.shareBackupFeedback.classList.remove('is-success');
        els.shareBackupFeedback.textContent = (res && res.error) || 'Invalid backup JSON.';
        return;
      }
      state = res.state;
      persistState();
      els.restoreJsonInput.value = '';
      applyBrandingUI();
      populatePresetSelects();
      syncQuickMetaInputs(getActivePreset());
      syncDraftInputs();
      populateSetupFields();
      els.shareBackupFeedback.classList.add('is-success');
      els.shareBackupFeedback.textContent = 'Backup restored successfully.';
      updateHistoryBadge();
      renderRegister();
      showToast('Backup restored');
    });

    // History Drawer
    els.closeHistoryBtn.addEventListener('click', () => closeModal(els.historyModal));
    els.historyModal.addEventListener('click', (e) => {
      if (e.target === els.historyModal) closeModal(els.historyModal);
    });

    els.historySearch.addEventListener('input', renderHistoryList);
    els.historyDateFilter.addEventListener('change', renderHistoryList);
    els.historyClearFilterBtn.addEventListener('click', () => {
      els.historySearch.value = '';
      els.historyDateFilter.value = '';
      renderHistoryList();
    });

    els.historyList.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-history-action]');
      if (!btn) return;
      const action = btn.dataset.historyAction;
      const id = btn.dataset.historyId;
      if (!id) return;

      if (action === 'load') {
        loadHistoryRecord(id);
      } else if (action === 'delete') {
        state = store.deleteHistoryRecord(state, id);
        persistState();
        updateHistoryBadge();
        renderHistoryList();
        showToast('History entry deleted');
      }
    });

    // SW Update Toast
    els.swUpdateBtn.addEventListener('click', () => {
      if (typeof swApplyUpdateFn === 'function') {
        swApplyUpdateFn();
      } else if (pwaCtrl && typeof pwaCtrl.applyUpdate === 'function') {
        pwaCtrl.applyUpdate();
      }
      els.swUpdateToast.hidden = true;
    });

    els.swDismissBtn.addEventListener('click', () => {
      els.swUpdateToast.hidden = true;
    });

    // System theme watcher for Auto mode
    if (typeof window.matchMedia === 'function') {
      const media = window.matchMedia('(prefers-color-scheme: dark)');
      const onThemeMediaChange = () => {
        if (state.branding.theme === 'auto') {
          applyBrandingUI();
        }
      };
      if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', onThemeMediaChange);
      } else if (typeof media.addListener === 'function') {
        media.addListener(onThemeMediaChange);
      }
    }

    document.addEventListener('keydown', handleGlobalKeydown);
  }

  function init() {
    applyBrandingUI();
    if (splashMod && typeof splashMod.initSplash === 'function') {
      splashCtrl = splashMod.initSplash({ rootEl: els.splashScreen });
    } else if (els.splashScreen) {
      els.splashScreen.hidden = true;
      els.splashScreen.setAttribute('aria-hidden', 'true');
    }
    populatePresetSelects();
    syncQuickMetaInputs(getActivePreset());
    syncDraftInputs();
    updateHistoryBadge();
    renderRegister();
    checkSharedLinkOnLoad();
    wireEvents();

    // Optional URL view shortcut from manifest (?view=history)
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'history' || window.location.hash === '#history') {
        renderHistoryList();
        openModal(els.historyModal, els.historySearch);
      }
    } catch {
      /* Ignore URL parsing errors. */
    }

    pwaCtrl = pwaMod.initPwa({
      onInstallReady(canInstall) {
        els.installButton.hidden = !canInstall;
        if (els.sheetInstallBtn) els.sheetInstallBtn.hidden = !canInstall;
      },
      onInstalled() {
        els.installButton.hidden = true;
        if (els.sheetInstallBtn) els.sheetInstallBtn.hidden = true;
        els.iosInstallBanner.hidden = true;
        showToast('UniRoll installed');
      },
      onOfflineChange(isOffline) {
        els.offlineBadge.hidden = !isOffline;
      },
      onUpdateReady(applyFn) {
        swApplyUpdateFn = applyFn;
        els.swUpdateToast.hidden = false;
      },
      onIosHint(show) {
        if (!show) {
          els.iosInstallBanner.hidden = true;
          return;
        }
        try {
          if (localStorage.getItem(IOS_HINT_DISMISSED_KEY) === '1') return;
        } catch {
          /* Ignore storage access errors. */
        }
        els.iosInstallBanner.hidden = false;
      },
    });
  }

  init();
})();
