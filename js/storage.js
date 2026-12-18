(function (root, factory) {
  const configMod = (root.UniRoll && root.UniRoll.config)
    || (typeof require === 'function' ? require('./config.js') : null);
  const parserMod = (root.UniRoll && root.UniRoll.parser)
    || (typeof require === 'function' ? require('./parser.js') : null);
  const api = factory(configMod, parserMod);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  const uni = (root.UniRoll = root.UniRoll || {});
  uni.storage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (config, parser) {
  'use strict';

  const STORAGE_KEY = 'uniroll_register_v2';
  const PREVIOUS_V2_KEY = 'rollcall_register_v2';
  const LEGACY_KEY = 'rollcall-register-entry';
  const MAX_HISTORY_RECORDS = 365;

  function isPlainObject(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  }

  function todayLocalISO() {
    if (parser && typeof parser.localDateISO === 'function') {
      return parser.localDateISO();
    }
    const now = new Date();
    const y = String(now.getFullYear()).padStart(4, '0');
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function isValidIsoDate(value) {
    if (typeof value !== 'string') return false;
    const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return false;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const dt = new Date(year, month - 1, day, 12, 0, 0);
    return !Number.isNaN(dt.getTime())
      && dt.getFullYear() === year
      && dt.getMonth() === month - 1
      && dt.getDate() === day;
  }

  function createId(prefix) {
    const rand = Math.random().toString(36).slice(2, 7);
    return `${prefix}-${Date.now()}-${rand}`;
  }

  function toNonNegInt(value, fallback) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return Math.max(0, Math.trunc(value));
    }
    if (typeof value === 'string' && value.trim()) {
      const n = Number(value.trim());
      if (Number.isFinite(n)) {
        return Math.max(0, Math.trunc(n));
      }
    }
    return fallback;
  }

  function resolveDefaultBackend() {
    try {
      return typeof globalThis !== 'undefined' ? globalThis.localStorage : null;
    } catch {
      return null;
    }
  }

  function hasStorageApi(backend) {
    return Boolean(backend)
      && typeof backend.getItem === 'function'
      && typeof backend.setItem === 'function';
  }

  function isQuotaError(err) {
    if (!err) return false;
    return err.name === 'QuotaExceededError'
      || err.name === 'NS_ERROR_DOM_QUOTA_REACHED'
      || err.code === 22
      || err.code === 1014;
  }

  function sanitizeDraft(rawDraft, allowEmptyDate) {
    const src = isPlainObject(rawDraft) ? rawDraft : {};
    let date = todayLocalISO();
    if (allowEmptyDate && src.date === '') {
      date = '';
    } else if (isValidIsoDate(src.date)) {
      date = src.date.trim();
    }

    return {
      date,
      mode: src.mode === 'absent' ? 'absent' : 'present',
      input: typeof src.input === 'string' ? src.input.slice(0, 20000) : '',
      notes: typeof src.notes === 'string' ? src.notes.slice(0, 2000) : '',
    };
  }

  function sanitizeHistoryRecord(raw, fallbackPresetId) {
    if (!isPlainObject(raw)) return null;

    const date = isValidIsoDate(raw.date) ? raw.date.trim() : todayLocalISO();
    const presetId = typeof raw.presetId === 'string' && raw.presetId.trim()
      ? raw.presetId.trim().slice(0, 64)
      : (fallbackPresetId || 'preset-default');
    const presetName = typeof raw.presetName === 'string' ? raw.presetName.trim().slice(0, 80) : '';
    const section = typeof raw.section === 'string' ? raw.section.trim().slice(0, 40) : '';
    const subject = typeof raw.subject === 'string' ? raw.subject.trim().slice(0, 100) : '';
    const faculty = typeof raw.faculty === 'string' ? raw.faculty.trim().slice(0, 100) : '';
    const period = typeof raw.period === 'string' ? raw.period.trim().slice(0, 60) : '';
    const mode = raw.mode === 'absent' ? 'absent' : 'present';
    const input = typeof raw.input === 'string' ? raw.input.slice(0, 20000) : '';
    const notes = typeof raw.notes === 'string' ? raw.notes.slice(0, 2000) : '';

    const presentCount = toNonNegInt(raw.presentCount, 0);
    const absentCount = toNonNegInt(raw.absentCount, 0);
    const totalCount = toNonNegInt(raw.totalCount, presentCount + absentCount);
    const rawPct = typeof raw.percentage === 'number' && Number.isFinite(raw.percentage)
      ? Math.round(raw.percentage)
      : (totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0);
    const percentage = Math.max(0, Math.min(100, rawPct));

    const updatedAt = typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
      ? new Date(raw.updatedAt).toISOString()
      : new Date().toISOString();

    const id = typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim().slice(0, 80)
      : createId('rec');

    return {
      id,
      date,
      presetId,
      presetName,
      section,
      subject,
      faculty,
      period,
      mode,
      input,
      notes,
      presentCount,
      absentCount,
      totalCount,
      percentage,
      updatedAt,
    };
  }

  function sortAndCapHistory(records) {
    const seenIds = new Set();
    const unique = [];
    for (const item of records) {
      if (!item || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      unique.push(item);
    }

    unique.sort((a, b) => {
      const dateCmp = b.date.localeCompare(a.date);
      if (dateCmp !== 0) return dateCmp;
      return (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });

    return unique.slice(0, MAX_HISTORY_RECORDS);
  }

  function sanitizeState(rawState) {
    const src = isPlainObject(rawState) ? rawState : {};
    const branding = config.sanitizeBranding(src.branding);

    const presets = [];
    const seenPresetIds = new Set();
    if (Array.isArray(src.presets)) {
      for (const rawPreset of src.presets) {
        if (!isPlainObject(rawPreset)) continue;
        const clean = config.sanitizePreset(rawPreset);
        if (!seenPresetIds.has(clean.id)) {
          seenPresetIds.add(clean.id);
          presets.push(clean);
        }
      }
    }
    if (presets.length === 0) {
      presets.push(config.sanitizePreset(config.DEFAULT_PRESET));
    }

    const activePresetId = typeof src.activePresetId === 'string'
      && presets.some((p) => p.id === src.activePresetId)
      ? src.activePresetId
      : presets[0].id;

    const draft = sanitizeDraft(src.draft, isPlainObject(src.draft));

    const historyRaw = Array.isArray(src.history) ? src.history : [];
    const historySanitized = [];
    for (const entry of historyRaw) {
      const cleanEntry = sanitizeHistoryRecord(entry, activePresetId);
      if (cleanEntry) historySanitized.push(cleanEntry);
    }

    return {
      version: 2,
      branding,
      presets,
      activePresetId,
      draft,
      history: sortAndCapHistory(historySanitized),
    };
  }

  /**
   * Creates a persistence store bound to localStorage or a custom Storage-compatible backend.
   * @param {Storage|null} [storageBackend]
   */
  function createStore(storageBackend) {
    const backend = storageBackend === undefined ? resolveDefaultBackend() : storageBackend;

    function safeRead(key) {
      if (!hasStorageApi(backend)) return null;
      try {
        return backend.getItem(key);
      } catch {
        return null;
      }
    }

    /**
     * Loads v2 state from storage, migrating legacy v1 entries if present.
     * @returns {ReturnType<typeof sanitizeState>}
     */
    function loadState() {
      const v2Text = safeRead(STORAGE_KEY) || safeRead(PREVIOUS_V2_KEY);
      if (typeof v2Text === 'string' && v2Text.trim()) {
        try {
          const parsed = JSON.parse(v2Text);
          if (isPlainObject(parsed)) {
            return sanitizeState(parsed);
          }
        } catch {
          // Fall through to legacy migration / safe defaults when v2 payload is corrupted.
        }
      }

      const legacyText = safeRead(LEGACY_KEY);
      if (typeof legacyText === 'string' && legacyText.trim()) {
        try {
          const legacy = JSON.parse(legacyText);
          if (isPlainObject(legacy)) {
            const migratedPreset = config.sanitizePreset({
              ...config.DEFAULT_PRESET,
              section: typeof legacy.section === 'string' && legacy.section.trim()
                ? legacy.section.trim()
                : config.DEFAULT_PRESET.section,
            });
            const migratedDraft = {
              date: isValidIsoDate(legacy.date) ? legacy.date.trim() : todayLocalISO(),
              mode: 'present',
              input: typeof legacy.input === 'string' ? legacy.input : '',
              notes: '',
            };
            return sanitizeState({
              version: 2,
              branding: config.DEFAULT_BRANDING,
              presets: [migratedPreset],
              activePresetId: migratedPreset.id,
              draft: migratedDraft,
              history: [],
            });
          }
        } catch {
          // Ignore malformed legacy entry.
        }
      }

      return sanitizeState({});
    }

    /**
     * Saves sanitized state to storage, catching QuotaExceededError safely.
     * @param {object} state
     * @returns {{ ok: boolean, error: string | null }}
     */
    function saveState(state) {
      const clean = sanitizeState(state);
      if (!hasStorageApi(backend)) {
        return { ok: false, error: 'Browser storage is unavailable.' };
      }
      try {
        backend.setItem(STORAGE_KEY, JSON.stringify(clean));
        return { ok: true, error: null };
      } catch (err) {
        if (isQuotaError(err)) {
          return {
            ok: false,
            error: 'Storage quota exceeded. Export a JSON backup or delete older history entries.',
          };
        }
        return {
          ok: false,
          error: err && err.message ? err.message : 'Unable to save register state.',
        };
      }
    }

    /**
     * Inserts or updates a class preset cleanly without mutating input state.
     * @param {object} state
     * @param {object} preset
     */
    function upsertPreset(state, preset) {
      const base = sanitizeState(state);
      const cleanPreset = config.sanitizePreset(preset);
      const nextPresets = [...base.presets];
      const existingIdx = nextPresets.findIndex((item) => item.id === cleanPreset.id);
      if (existingIdx >= 0) {
        nextPresets[existingIdx] = cleanPreset;
      } else {
        nextPresets.push(cleanPreset);
      }
      const activePresetId = nextPresets.some((item) => item.id === base.activePresetId)
        ? base.activePresetId
        : cleanPreset.id;
      return {
        ...base,
        presets: nextPresets,
        activePresetId,
      };
    }

    /**
     * Deletes a class preset by ID while always retaining at least one preset.
     * @param {object} state
     * @param {string} presetId
     */
    function deletePreset(state, presetId) {
      const base = sanitizeState(state);
      if (base.presets.length <= 1) {
        return base;
      }
      const remaining = base.presets.filter((item) => item.id !== presetId);
      if (remaining.length === 0) {
        return base;
      }
      const activePresetId = remaining.some((item) => item.id === base.activePresetId)
        ? base.activePresetId
        : remaining[0].id;
      return {
        ...base,
        presets: remaining,
        activePresetId,
      };
    }

    /**
     * Saves or updates a daily attendance history record (keyed by date+presetId+section+subject),
     * keeping entries sorted newest first and capped at 365 entries.
     * @param {object} state
     * @param {object} record
     */
    function saveHistoryRecord(state, record) {
      const base = sanitizeState(state);
      const cleanRecord = sanitizeHistoryRecord(record, base.activePresetId);
      if (!cleanRecord) {
        return base;
      }

      const nextHistory = [...base.history];
      const matchIdx = nextHistory.findIndex((item) => (
        item.date === cleanRecord.date
        && item.presetId === cleanRecord.presetId
        && item.section === cleanRecord.section
        && item.subject === cleanRecord.subject
      ));

      if (matchIdx >= 0) {
        const preservedId = typeof record?.id === 'string' && record.id.trim()
          ? cleanRecord.id
          : nextHistory[matchIdx].id;
        nextHistory[matchIdx] = {
          ...cleanRecord,
          id: preservedId,
        };
      } else {
        nextHistory.push(cleanRecord);
      }

      return {
        ...base,
        history: sortAndCapHistory(nextHistory),
      };
    }

    /**
     * Deletes a saved attendance history record by ID.
     * @param {object} state
     * @param {string} id
     */
    function deleteHistoryRecord(state, id) {
      const base = sanitizeState(state);
      return {
        ...base,
        history: base.history.filter((item) => item.id !== id),
      };
    }

    /**
     * Exports a formatted JSON backup string of the sanitized register state.
     * @param {object} state
     * @returns {string}
     */
    function exportBackupJson(state) {
      const clean = sanitizeState(state);
      return JSON.stringify({
        version: 2,
        exportedAt: new Date().toISOString(),
        branding: clean.branding,
        presets: clean.presets,
        activePresetId: clean.activePresetId,
        draft: clean.draft,
        history: clean.history,
      }, null, 2);
    }

    /**
     * Validates and imports a JSON backup string, sanitizing all fields including logoUrl.
     * @param {object} state
     * @param {unknown} jsonText
     * @returns {{ ok: boolean, state: ReturnType<typeof sanitizeState>, error: string | null }}
     */
    function importBackupJson(state, jsonText) {
      const fallbackState = sanitizeState(state);
      if (typeof jsonText !== 'string' || !jsonText.trim()) {
        return { ok: false, state: fallbackState, error: 'Backup JSON cannot be empty.' };
      }

      let parsed;
      try {
        parsed = JSON.parse(jsonText);
      } catch {
        return { ok: false, state: fallbackState, error: 'Invalid JSON syntax in backup.' };
      }

      if (!isPlainObject(parsed)) {
        return { ok: false, state: fallbackState, error: 'Backup must be a JSON object.' };
      }

      const candidate = isPlainObject(parsed.state) ? parsed.state : parsed;
      const hasKnownFields = candidate.version === 2
        || candidate.branding !== undefined
        || candidate.presets !== undefined
        || candidate.history !== undefined
        || candidate.draft !== undefined;

      if (!hasKnownFields) {
        return { ok: false, state: fallbackState, error: 'Backup does not look like a UniRoll export.' };
      }

      if (candidate.branding !== undefined && !isPlainObject(candidate.branding)) {
        return { ok: false, state: fallbackState, error: 'Invalid branding object in backup.' };
      }
      if (candidate.presets !== undefined && !Array.isArray(candidate.presets)) {
        return { ok: false, state: fallbackState, error: 'Invalid presets list in backup.' };
      }
      if (candidate.history !== undefined && !Array.isArray(candidate.history)) {
        return { ok: false, state: fallbackState, error: 'Invalid history list in backup.' };
      }
      if (candidate.draft !== undefined && !isPlainObject(candidate.draft)) {
        return { ok: false, state: fallbackState, error: 'Invalid draft object in backup.' };
      }

      return {
        ok: true,
        state: sanitizeState(candidate),
        error: null,
      };
    }

    return {
      loadState,
      saveState,
      upsertPreset,
      deletePreset,
      saveHistoryRecord,
      deleteHistoryRecord,
      exportBackupJson,
      importBackupJson,
    };
  }

  return {
    STORAGE_KEY,
    LEGACY_KEY,
    MAX_HISTORY_RECORDS,
    createStore,
  };
});
