const test = require('node:test');
const assert = require('node:assert/strict');

const storage = require('../js/storage.js');
const config = require('../js/config.js');

function createMockBackend(initial = {}, opts = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      if (opts.throwQuota) {
        const err = new Error('Quota exceeded');
        err.name = 'QuotaExceededError';
        throw err;
      }
      map.set(key, String(value));
    },
    _map: map,
  };
}

test('storage exposes constants and UMD attachment', () => {
  assert.equal(globalThis.UniRoll.storage, storage);
  assert.equal(storage.STORAGE_KEY, 'uniroll_register_v2');
  assert.equal(storage.LEGACY_KEY, 'rollcall-register-entry');
});

test('loadState initializes defaults on empty storage and migrates legacy v1 entries', () => {
  const emptyStore = storage.createStore(createMockBackend());
  const fresh = emptyStore.loadState();
  assert.equal(fresh.version, 2);
  assert.deepEqual(fresh.branding, config.DEFAULT_BRANDING);
  assert.equal(fresh.presets.length, 1);
  assert.equal(fresh.activePresetId, 'preset-default');
  assert.match(fresh.draft.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(fresh.draft.mode, 'present');
  assert.deepEqual(fresh.history, []);

  // Legacy migration from rollcall-register-entry.
  const legacyStore = storage.createStore(createMockBackend({
    [storage.LEGACY_KEY]: JSON.stringify({
      date: '2026-11-12',
      section: 'B',
      input: '1 2 4 5',
    }),
  }));
  const migrated = legacyStore.loadState();
  assert.equal(migrated.presets[0].section, 'B');
  assert.equal(migrated.draft.date, '2026-11-12');
  assert.equal(migrated.draft.input, '1 2 4 5');
  assert.equal(migrated.draft.mode, 'present');

  // Migration from previous RollCall v2 key preserves branding and history.
  const prevV2Store = storage.createStore(createMockBackend({
    rollcall_register_v2: JSON.stringify({
      version: 2,
      branding: { institutionName: 'Srusti Academy' },
      presets: [{ id: 'p-1', name: 'CSE-C', section: 'C', startRoll: 1, endRoll: 60 }],
      activePresetId: 'p-1',
    }),
  }));
  const migratedV2 = prevV2Store.loadState();
  assert.equal(migratedV2.branding.institutionName, 'Srusti Academy');
  assert.equal(migratedV2.presets[0].endRoll, 60);

  // Corrupt JSON fails safely to clean defaults.
  const corruptStore = storage.createStore(createMockBackend({
    [storage.STORAGE_KEY]: '{broken-json',
    [storage.LEGACY_KEY]: 'also-broken',
  }));
  const recovered = corruptStore.loadState();
  assert.equal(recovered.version, 2);
  assert.equal(recovered.presets.length, 1);
});

test('saveState persists sanitized JSON and catches QuotaExceededError gracefully', () => {
  const backend = createMockBackend();
  const store = storage.createStore(backend);
  const state = store.loadState();
  state.branding.institutionName = 'Test Institute';

  const saved = store.saveState(state);
  assert.deepEqual(saved, { ok: true, error: null });
  const reloaded = store.loadState();
  assert.equal(reloaded.branding.institutionName, 'Test Institute');

  const fullStore = storage.createStore(createMockBackend({}, { throwQuota: true }));
  const failed = fullStore.saveState(state);
  assert.equal(failed.ok, false);
  assert.match(failed.error, /quota/i);

  const nullStore = storage.createStore(null);
  assert.equal(nullStore.loadState().version, 2);
  assert.equal(nullStore.saveState(state).ok, false);
});

test('upsertPreset and deletePreset manage presets immutably while keeping at least 1 preset', () => {
  const store = storage.createStore(createMockBackend());
  const initial = store.loadState();

  const added = store.upsertPreset(initial, { id: 'preset-a', name: 'Section A', section: 'A', endRoll: 60 });
  assert.equal(initial.presets.length, 1);
  assert.equal(added.presets.length, 2);
  assert.equal(added.presets[1].section, 'A');

  const updated = store.upsertPreset(added, { id: 'preset-a', name: 'Section A Lab', section: 'A', endRoll: 30 });
  assert.equal(updated.presets.length, 2);
  assert.equal(updated.presets[1].name, 'Section A Lab');
  assert.equal(updated.presets[1].endRoll, 30);

  // Deleting active preset switches activePresetId to remaining preset.
  const activeOnA = { ...updated, activePresetId: 'preset-a' };
  const afterDelete = store.deletePreset(activeOnA, 'preset-a');
  assert.equal(afterDelete.presets.length, 1);
  assert.equal(afterDelete.activePresetId, 'preset-default');

  // Cannot delete last remaining preset.
  const kept = store.deletePreset(afterDelete, 'preset-default');
  assert.equal(kept.presets.length, 1);
  assert.equal(kept.presets[0].id, 'preset-default');
});

test('saveHistoryRecord deduplicates by date+presetId+section+subject, sorts newest first, and caps at 365', () => {
  const store = storage.createStore(createMockBackend());
  let state = store.loadState();

  state = store.saveHistoryRecord(state, {
    date: '2026-12-10',
    presetId: 'preset-default',
    section: 'C',
    subject: 'DBMS',
    mode: 'present',
    input: '1 2',
    presentCount: 2,
    absentCount: 50,
    totalCount: 52,
    percentage: 4,
    updatedAt: '2026-12-10T09:00:00.000Z',
  });
  const firstId = state.history[0].id;

  // Same date + presetId + section + subject updates existing record instead of duplicating.
  state = store.saveHistoryRecord(state, {
    date: '2026-12-10',
    presetId: 'preset-default',
    section: 'C',
    subject: 'DBMS',
    mode: 'present',
    input: '1-5',
    presentCount: 5,
    absentCount: 47,
    totalCount: 52,
    percentage: 10,
    updatedAt: '2026-12-10T10:00:00.000Z',
  });
  assert.equal(state.history.length, 1);
  assert.equal(state.history[0].id, firstId);
  assert.equal(state.history[0].presentCount, 5);

  // Newer date sorts first; deleting by id removes it.
  state = store.saveHistoryRecord(state, {
    id: 'rec-newer',
    date: '2026-12-18',
    presetId: 'preset-default',
    section: 'C',
    subject: 'OS',
    mode: 'absent',
    input: '3',
    presentCount: 51,
    absentCount: 1,
    totalCount: 52,
    percentage: 98,
  });
  assert.equal(state.history.length, 2);
  assert.equal(state.history[0].id, 'rec-newer');

  state = store.deleteHistoryRecord(state, 'rec-newer');
  assert.equal(state.history.length, 1);
  assert.equal(state.history[0].id, firstId);

  // Cap at 365 entries, retaining newest.
  let cappedState = store.loadState();
  for (let i = 0; i < 370; i += 1) {
    const dt = new Date(Date.UTC(2025, 0, 1 + i));
    const iso = dt.toISOString().slice(0, 10);
    cappedState = store.saveHistoryRecord(cappedState, {
      id: `rec-${i}`,
      date: iso,
      presetId: 'preset-default',
      section: 'C',
      subject: `Sub-${i}`,
      presentCount: 40,
      absentCount: 12,
      totalCount: 52,
      percentage: 77,
    });
  }
  assert.equal(cappedState.history.length, 365);
  assert.equal(cappedState.history[0].id, 'rec-369');
  assert.equal(cappedState.history[364].id, 'rec-5');
});

test('exportBackupJson and importBackupJson validate schema and sanitize unsafe fields', () => {
  const store = storage.createStore(createMockBackend());
  let state = store.loadState();
  state.branding = config.sanitizeBranding({
    institutionName: 'Backup College',
    logoUrl: 'https://example.edu/logo.png',
    accentColor: '#9f1239',
  });
  state = store.saveHistoryRecord(state, {
    id: 'h-1',
    date: '2026-12-18',
    presetId: 'preset-default',
    section: 'C',
    subject: 'AI',
    presentCount: 50,
    absentCount: 2,
    totalCount: 52,
    percentage: 96,
  });

  const backupJson = store.exportBackupJson(state);
  const imported = store.importBackupJson(store.loadState(), backupJson);
  assert.equal(imported.ok, true);
  assert.equal(imported.error, null);
  assert.equal(imported.state.branding.institutionName, 'Backup College');
  assert.equal(imported.state.branding.logoUrl, 'https://example.edu/logo.png');
  assert.equal(imported.state.history.length, 1);

  // Importing a backup containing unsafe logoUrl & oversized preset range sanitizes them.
  const hostileJson = JSON.stringify({
    version: 2,
    branding: {
      institutionName: 'Imported Org',
      logoUrl: 'javascript:alert(1)',
    },
    presets: [{ id: 'p1', name: 'Big Class', startRoll: 1, endRoll: 9000 }],
  });
  const sanitizedImport = store.importBackupJson(state, hostileJson);
  assert.equal(sanitizedImport.ok, true);
  assert.equal(sanitizedImport.state.branding.logoUrl, '');
  assert.equal(sanitizedImport.state.presets[0].endRoll, 500);

  // Invalid backups preserve caller state.
  for (const bad of ['', '{not json', '[]', '{"unrelated":true}', '{"version":2,"presets":"bad"}']) {
    const failed = store.importBackupJson(state, bad);
    assert.equal(failed.ok, false);
    assert.ok(failed.error.length > 0);
    assert.equal(failed.state.branding.institutionName, 'Backup College');
  }
});
