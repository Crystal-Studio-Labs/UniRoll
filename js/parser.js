(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  const uni = (root.UniRoll = root.UniRoll || {});
  uni.parser = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const MAX_ROSTER_ITEMS = 500;
  const MAX_EXCLUDED_RANGE = 2000;
  const MAX_INPUT_RANGE_EXPAND = 2000;

  /**
   * Parses an exclusion list such as "13, 27-29" into a Set of roll numbers.
   * @param {unknown} text
   * @returns {Set<number>}
   */
  function parseExcludedRolls(text) {
    const excluded = new Set();
    if (typeof text !== 'string' || !text.trim()) {
      return excluded;
    }
    const normalized = text.replace(/(\d)\s*(?:\.\.|[-–—])\s*(\d)/g, '$1-$2');
    const tokens = normalized.split(/[\s,;]+/).filter(Boolean);
    for (const token of tokens) {
      if (/^\d+$/.test(token)) {
        const value = Number(token);
        if (Number.isSafeInteger(value)) {
          excluded.add(value);
        }
        continue;
      }
      const rangeMatch = token.match(/^(\d+)-(\d+)$/);
      if (rangeMatch) {
        const start = Number(rangeMatch[1]);
        const end = Number(rangeMatch[2]);
        if (Number.isSafeInteger(start) && Number.isSafeInteger(end) && start <= end && end - start <= MAX_EXCLUDED_RANGE) {
          for (let roll = start; roll <= end; roll += 1) {
            excluded.add(roll);
          }
        }
      }
    }
    return excluded;
  }

  /**
   * Formats a numeric roll number with an optional prefix and zero-padding.
   * @param {number|string} rollNumber
   * @param {string} [prefix='']
   * @param {number} [zeroPad=0]
   * @returns {string}
   */
  function formatRollCode(rollNumber, prefix = '', zeroPad = 0) {
    const safePrefix = typeof prefix === 'string' ? prefix : '';
    const parsedPad = Number(zeroPad);
    const safePad = Number.isFinite(parsedPad) ? Math.max(0, Math.min(20, Math.trunc(parsedPad))) : 0;
    return `${safePrefix}${String(rollNumber).padStart(safePad, '0')}`;
  }

  function cleanRosterName(raw) {
    let text = raw.trim();
    if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) {
      text = text.slice(1, -1).trim();
    }
    return text;
  }

  /**
   * Parses student names from multi-line text supporting delimited, prefixed, or sequential formats.
   * @param {unknown} rosterText
   * @returns {Map<number|string, string>}
   */
  function parseRosterNames(rosterText) {
    const map = new Map();
    if (typeof rosterText !== 'string' || !rosterText.trim()) {
      return map;
    }

    const lines = rosterText.split(/\r\n?|\n/);
    let seqRoll = 1;

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      // Skip a typical CSV header row on the first non-empty line.
      if (seqRoll === 1 && /^(?:roll(?:\s*(?:no\.?|number))?|code|id)\s*[,;\t|:-]\s*(?:student\s*)?name$/i.test(line)) {
        continue;
      }

      let token = '';
      let rawName = '';

      // 1. Numeric token with explicit delimiter (handles "1, Name", "1 - Name", "1-Name", "1: Name", "1. Name").
      const numericDelimited = line.match(/^(\d+)\s*(?:,|\t|;|\||:|\s*[-–—.]\s*)\s*(.+)$/);
      if (numericDelimited) {
        token = numericDelimited[1];
        rawName = numericDelimited[2];
      } else {
        // 2. Prefixed/alphanumeric roll code containing a digit with explicit delimiter (protects hyphenated names like "Jean-Luc").
        const codeDelimited = line.match(/^([A-Za-z0-9_./-]*\d[A-Za-z0-9_./-]*)\s*(?:,|\t|;|\||:|\s+[-–—]\s+)\s*(.+)$/);
        if (codeDelimited) {
          token = codeDelimited[1];
          rawName = codeDelimited[2];
        } else {
          // 3. Space-separated code containing at least one digit + name (e.g. "24CSE01 Name" or "05 Name").
          const spaceSeparated = line.match(/^([A-Za-z0-9_./-]*\d[A-Za-z0-9_./-]*)\s+(.+)$/);
          if (spaceSeparated) {
            token = spaceSeparated[1];
            rawName = spaceSeparated[2];
          }
        }
      }

      if (token) {
        const name = cleanRosterName(rawName);
        if (!name) continue;
        map.set(token.toLowerCase(), name);
        const trailingDigits = token.match(/(\d+)$/);
        if (trailingDigits) {
          const rollNum = Number(trailingDigits[1]);
          if (Number.isSafeInteger(rollNum)) {
            map.set(rollNum, name);
            seqRoll = rollNum + 1;
          }
        }
      } else {
        const name = cleanRosterName(line);
        if (!name) continue;
        map.set(seqRoll, name);
        seqRoll += 1;
      }
    }

    return map;
  }

  function parseBoundedInt(value, fallback) {
    if (typeof value === 'number') {
      return Number.isFinite(value) ? Math.trunc(value) : fallback;
    }
    if (typeof value === 'string' && value.trim()) {
      const n = Number(value.trim());
      return Number.isFinite(n) ? Math.trunc(n) : fallback;
    }
    return fallback;
  }

  /**
   * Builds the active roll roster array from preset configuration, skipping excluded rolls (max 500 items).
   * @param {object} [preset]
   * @returns {Array<{ roll: number, code: string, name: string }>}
   */
  function buildRoster(preset = {}) {
    const src = preset && typeof preset === 'object' ? preset : {};
    const startRoll = Math.max(0, parseBoundedInt(src.startRoll, 1));
    let endRoll = parseBoundedInt(src.endRoll, Math.max(startRoll, 52));
    if (endRoll < startRoll) {
      endRoll = startRoll;
    }

    const prefix = typeof src.prefix === 'string' ? src.prefix.trim() : '';
    const zeroPad = Math.max(0, Math.min(6, parseBoundedInt(src.zeroPad, 0)));
    const excluded = parseExcludedRolls(src.excludedRolls || '');
    const nameMap = parseRosterNames(src.rosterText || '');

    const roster = [];
    const hardEnd = Math.min(endRoll, startRoll + MAX_ROSTER_ITEMS - 1 + excluded.size);
    for (let roll = startRoll; roll <= hardEnd && roster.length < MAX_ROSTER_ITEMS; roll += 1) {
      if (excluded.has(roll)) continue;
      const code = formatRollCode(roll, prefix, zeroPad);
      const name = nameMap.get(code.toLowerCase()) ?? nameMap.get(roll) ?? '';
      roster.push({ roll, code, name });
    }

    // Attach non-enumerable metadata so parseRollInput knows exact boundaries & exclusions.
    Object.defineProperty(roster, '_meta', {
      value: {
        startRoll,
        endRoll: roster.length >= MAX_ROSTER_ITEMS ? roster[roster.length - 1].roll : endRoll,
        prefix,
        zeroPad,
        excludedSet: excluded,
      },
      enumerable: false,
      configurable: true,
    });

    return roster;
  }

  function inferPrefixFromRoster(roster) {
    if (!roster.length) return '';
    if (roster._meta && typeof roster._meta.prefix === 'string') {
      return roster._meta.prefix;
    }

    let shortestPrefix = null;
    for (const item of roster) {
      const rollStr = String(item.roll);
      const code = typeof item.code === 'string' ? item.code : rollStr;
      if (!code.endsWith(rollStr)) {
        return '';
      }
      const candidate = code.slice(0, code.length - rollStr.length);
      if (shortestPrefix === null || candidate.length < shortestPrefix.length) {
        shortestPrefix = candidate;
      }
    }

    if (!shortestPrefix || /^0+$/.test(shortestPrefix)) {
      return '';
    }
    // Strip zero-padding zeros when a non-digit prefix precedes them (e.g. "24CSE0" -> "24CSE").
    const stripped = shortestPrefix.match(/^(.+[^0-9])0+$/);
    if (stripped) {
      return stripped[1];
    }
    return shortestPrefix;
  }

  function buildRosterLookup(roster) {
    const list = Array.isArray(roster) ? roster : [];
    const rosterRollSet = new Set();
    const codeToRoll = new Map();
    const codeByRoll = new Map();
    let minRoll = Infinity;
    let maxRoll = -Infinity;

    for (const item of list) {
      if (!item || typeof item.roll !== 'number' || !Number.isSafeInteger(item.roll)) continue;
      rosterRollSet.add(item.roll);
      const code = typeof item.code === 'string' && item.code ? item.code : String(item.roll);
      codeToRoll.set(code.toLowerCase(), item.roll);
      codeByRoll.set(item.roll, code);
      if (item.roll < minRoll) minRoll = item.roll;
      if (item.roll > maxRoll) maxRoll = item.roll;
    }

    const meta = list._meta || null;
    const effectiveMin = meta ? meta.startRoll : (rosterRollSet.size ? minRoll : 0);
    const effectiveMax = meta ? meta.endRoll : (rosterRollSet.size ? maxRoll : -1);
    const excludedSet = meta ? meta.excludedSet : null;
    const expectedPrefix = inferPrefixFromRoster(list);
    const zeroPad = meta ? meta.zeroPad : 0;

    return {
      list,
      rosterRollSet,
      codeToRoll,
      codeByRoll,
      effectiveMin,
      effectiveMax,
      excludedSet,
      expectedPrefix,
      zeroPad,
    };
  }

  function parseSingleRollToken(token, lookup) {
    if (!token) return null;

    const exact = lookup.codeToRoll.get(token.toLowerCase());
    if (exact !== undefined) {
      return { roll: exact, usedPrefix: Boolean(lookup.expectedPrefix) };
    }

    if (/^\d+$/.test(token)) {
      const value = Number(token);
      if (Number.isSafeInteger(value)) {
        return { roll: value, usedPrefix: false };
      }
      return null;
    }

    if (lookup.expectedPrefix) {
      const lowerPrefix = lookup.expectedPrefix.toLowerCase();
      if (token.toLowerCase().startsWith(lowerPrefix)) {
        const rest = token.slice(lookup.expectedPrefix.length);
        if (/^\d+$/.test(rest)) {
          const value = Number(rest);
          if (Number.isSafeInteger(value)) {
            return { roll: value, usedPrefix: true };
          }
        }
      }
    }

    return null;
  }

  function parseRangeToken(token, lookup) {
    if (token.includes('..')) {
      const parts = token.split('..');
      if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
      const left = parseSingleRollToken(parts[0], lookup);
      const right = parseSingleRollToken(parts[1], lookup);
      if (!left || !right) return null;
      return { start: left.roll, end: right.roll, usedPrefix: left.usedPrefix || right.usedPrefix };
    }

    for (const dash of ['–', '—']) {
      if (token.includes(dash) && !lookup.expectedPrefix.includes(dash)) {
        const parts = token.split(dash);
        if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
        const left = parseSingleRollToken(parts[0], lookup);
        const right = parseSingleRollToken(parts[1], lookup);
        if (!left || !right) return null;
        return { start: left.roll, end: right.roll, usedPrefix: left.usedPrefix || right.usedPrefix };
      }
    }

    if (token.includes('-')) {
      for (let i = 1; i < token.length - 1; i += 1) {
        if (token[i] !== '-') continue;
        const leftStr = token.slice(0, i);
        const rightStr = token.slice(i + 1);
        const left = parseSingleRollToken(leftStr, lookup);
        const right = parseSingleRollToken(rightStr, lookup);
        if (left && right) {
          return { start: left.roll, end: right.roll, usedPrefix: left.usedPrefix || right.usedPrefix };
        }
      }
    }

    return null;
  }

  function uniqueArray(items) {
    return [...new Set(items)];
  }

  /**
   * Parses attendance roll input against a built roster in "present" or "absent" mode.
   * @param {unknown} text
   * @param {Array<{ roll: number, code: string, name: string }>} roster
   * @param {'present'|'absent'} [mode='present']
   */
  function parseRollInput(text, roster, mode = 'present') {
    const normalizedMode = mode === 'absent' ? 'absent' : 'present';
    const lookup = buildRosterLookup(roster);

    const enteredSet = new Set();
    const outOfRangeTokens = [];
    const excludedTokens = [];
    const invalidTokens = [];
    let duplicates = 0;

    const isExcludedRoll = (roll) => {
      if (lookup.excludedSet) {
        return lookup.excludedSet.has(roll) && roll >= lookup.effectiveMin && roll <= lookup.effectiveMax;
      }
      return lookup.rosterRollSet.size > 0
        && roll >= lookup.effectiveMin
        && roll <= lookup.effectiveMax
        && !lookup.rosterRollSet.has(roll);
    };

    const rawText = typeof text === 'string' ? text : '';
    const tokens = rawText.split(/[\s,;]+/).filter(Boolean);

    const recordRoll = (roll, tokenLabel) => {
      if (lookup.rosterRollSet.has(roll)) {
        if (enteredSet.has(roll)) {
          duplicates += 1;
        } else {
          enteredSet.add(roll);
        }
      } else if (isExcludedRoll(roll)) {
        excludedTokens.push(tokenLabel);
      } else {
        outOfRangeTokens.push(tokenLabel);
      }
    };

    for (const tok of tokens) {
      const single = parseSingleRollToken(tok, lookup);
      if (single) {
        recordRoll(single.roll, tok);
        continue;
      }

      const range = parseRangeToken(tok, lookup);
      if (!range || range.start > range.end) {
        invalidTokens.push(tok);
        continue;
      }

      if (lookup.rosterRollSet.size === 0 || range.end < lookup.effectiveMin || range.start > lookup.effectiveMax) {
        outOfRangeTokens.push(tok);
        continue;
      }

      if (range.start < lookup.effectiveMin) {
        const lowEnd = lookup.effectiveMin - 1;
        if (lowEnd - range.start <= 10) {
          for (let r = range.start; r <= lowEnd; r += 1) {
            recordRoll(r, String(r));
          }
        } else {
          outOfRangeTokens.push(`${range.start}-${lowEnd}`);
        }
      }

      const clampedStart = Math.max(range.start, lookup.effectiveMin);
      const clampedEnd = Math.min(range.end, lookup.effectiveMax);
      if (clampedEnd - clampedStart <= MAX_INPUT_RANGE_EXPAND) {
        for (let r = clampedStart; r <= clampedEnd; r += 1) {
          const label = range.usedPrefix && lookup.expectedPrefix
            ? formatRollCode(r, lookup.expectedPrefix, lookup.zeroPad)
            : String(r);
          recordRoll(r, label);
        }
      } else {
        for (const item of lookup.list) {
          if (item.roll >= clampedStart && item.roll <= clampedEnd) {
            recordRoll(item.roll, item.code);
          }
        }
      }

      if (range.end > lookup.effectiveMax) {
        const highStart = lookup.effectiveMax + 1;
        if (range.end - highStart <= 10) {
          for (let r = highStart; r <= range.end; r += 1) {
            recordRoll(r, String(r));
          }
        } else {
          outOfRangeTokens.push(`${highStart}-${range.end}`);
        }
      }
    }

    const presentSet = new Set();
    const absentSet = new Set();
    for (const item of lookup.list) {
      const inEntered = enteredSet.has(item.roll);
      const isPresent = normalizedMode === 'present' ? inEntered : !inEntered;
      if (isPresent) {
        presentSet.add(item.roll);
      } else {
        absentSet.add(item.roll);
      }
    }

    const totalCount = lookup.list.length;
    const presentCount = presentSet.size;
    const absentCount = absentSet.size;
    const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

    const messages = [];
    if (invalidTokens.length > 0) {
      messages.push(`${uniqueArray(invalidTokens).join(', ')} ignored (invalid roll format).`);
    }
    if (outOfRangeTokens.length > 0) {
      const rangeText = lookup.list.length > 0
        ? `${lookup.list[0].code}–${lookup.list[lookup.list.length - 1].code}`
        : 'empty roster';
      messages.push(`${uniqueArray(outOfRangeTokens).join(', ')} ignored (outside ${rangeText}).`);
    }
    if (excludedTokens.length > 0) {
      messages.push(`${uniqueArray(excludedTokens).join(', ')} ignored (excluded from roster).`);
    }
    if (duplicates > 0) {
      messages.push(`${duplicates} duplicate${duplicates === 1 ? '' : 's'} ignored.`);
    }

    return {
      mode: normalizedMode,
      enteredSet,
      presentSet,
      absentSet,
      presentCount,
      absentCount,
      totalCount,
      percentage,
      duplicates,
      outOfRangeTokens,
      excludedTokens,
      invalidTokens,
      messages,
    };
  }

  /**
   * Toggles a roll number in or out of roll input text, sorting ascending and condensing runs >= 3.
   * @param {unknown} text
   * @param {number} rollNumber
   * @param {Array<{ roll: number, code: string, name: string }>} roster
   * @param {boolean} [currentlyEntered]
   * @returns {string}
   */
  function toggleRollInText(text, rollNumber, roster, currentlyEntered) {
    const lookup = buildRosterLookup(roster);
    const parsed = parseRollInput(text, lookup.list, 'present');
    const nextSet = new Set(parsed.enteredSet);

    const target = Number(rollNumber);
    if (Number.isSafeInteger(target)) {
      const shouldRemove = typeof currentlyEntered === 'boolean'
        ? currentlyEntered
        : nextSet.has(target);
      if (shouldRemove) {
        nextSet.delete(target);
      } else if (lookup.rosterRollSet.size === 0 || lookup.rosterRollSet.has(target)) {
        nextSet.add(target);
      }
    }

    const sorted = [...nextSet].sort((a, b) => a - b);
    if (sorted.length === 0) return '';

    const tokenFor = (roll) => lookup.codeByRoll.get(roll) || String(roll);
    const parts = [];
    let runStart = sorted[0];
    let runEnd = sorted[0];

    const flushRun = (start, end) => {
      const len = end - start + 1;
      if (len >= 3) {
        parts.push(`${tokenFor(start)}-${tokenFor(end)}`);
      } else if (len === 2) {
        parts.push(tokenFor(start), tokenFor(end));
      } else {
        parts.push(tokenFor(start));
      }
    };

    for (let i = 1; i < sorted.length; i += 1) {
      if (sorted[i] === runEnd + 1) {
        runEnd = sorted[i];
      } else {
        flushRun(runStart, runEnd);
        runStart = sorted[i];
        runEnd = sorted[i];
      }
    }
    flushRun(runStart, runEnd);

    return parts.join(' ');
  }

  /**
   * Returns a local calendar date formatted as YYYY-MM-DD without UTC timezone shift.
   * @param {Date|string|number} [date=new Date()]
   * @returns {string}
   */
  function localDateISO(date = new Date()) {
    const candidate = date instanceof Date ? date : new Date(date);
    const d = Number.isNaN(candidate.getTime()) ? new Date() : candidate;
    const year = String(d.getFullYear()).padStart(4, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  /**
   * Formats an ISO YYYY-MM-DD date string for display, guarding empty or invalid dates.
   * @param {unknown} isoDate
   * @param {string} [locale]
   * @returns {string}
   */
  function formatDisplayDate(isoDate, locale) {
    if (typeof isoDate !== 'string' || !isoDate.trim()) {
      return 'Choose a date';
    }
    const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
      return 'Choose a date';
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const localMidday = new Date(year, month - 1, day, 12, 0, 0);
    if (
      Number.isNaN(localMidday.getTime())
      || localMidday.getFullYear() !== year
      || localMidday.getMonth() !== month - 1
      || localMidday.getDate() !== day
    ) {
      return 'Choose a date';
    }

    const resolvedLocale = locale
      || (typeof navigator !== 'undefined' && navigator.language)
      || 'en-US';
    const opts = { day: 'numeric', month: 'long', year: 'numeric' };
    try {
      return new Intl.DateTimeFormat(resolvedLocale, opts).format(localMidday);
    } catch {
      return new Intl.DateTimeFormat('en-US', opts).format(localMidday);
    }
  }

  /**
   * Formats a clean plain-text attendance summary suitable for WhatsApp or Telegram.
   * @param {object} context
   * @param {Array<{ roll: number, code: string, name: string }>} roster
   * @param {object} parsed
   * @returns {string}
   */
  function formatSummaryText(context, roster, parsed) {
    const ctx = context && typeof context === 'object' ? context : {};
    const branding = ctx.branding && typeof ctx.branding === 'object' ? ctx.branding : {};
    const preset = ctx.preset && typeof ctx.preset === 'object' ? ctx.preset : {};

    const institutionName = String(ctx.institutionName ?? branding.institutionName ?? 'UniRoll').trim() || 'UniRoll';
    const department = String(ctx.department ?? branding.department ?? '').trim();
    const date = String(ctx.date ?? '').trim();
    const section = String(ctx.section ?? preset.section ?? '').trim();
    const subject = String(ctx.subject ?? preset.subject ?? '').trim();
    const faculty = String(ctx.faculty ?? preset.faculty ?? '').trim();
    const period = String(ctx.period ?? preset.period ?? '').trim();
    const notes = String(ctx.notes ?? '').trim();

    const rosterList = Array.isArray(roster) ? roster : [];
    const presentSet = parsed && parsed.presentSet instanceof Set
      ? parsed.presentSet
      : new Set(Array.isArray(parsed?.presentSet) ? parsed.presentSet : []);
    const absentSet = parsed && parsed.absentSet instanceof Set
      ? parsed.absentSet
      : new Set(rosterList.filter((item) => !presentSet.has(item.roll)).map((item) => item.roll));

    const totalCount = typeof parsed?.totalCount === 'number' ? parsed.totalCount : rosterList.length;
    const presentCount = typeof parsed?.presentCount === 'number' ? parsed.presentCount : presentSet.size;
    const absentCount = typeof parsed?.absentCount === 'number' ? parsed.absentCount : absentSet.size;
    const percentage = typeof parsed?.percentage === 'number'
      ? parsed.percentage
      : (totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0);

    const lines = [];
    lines.push(department ? `${institutionName} — ${department}` : institutionName);
    const displayDate = date ? formatDisplayDate(date) : '';
    if (displayDate && displayDate !== 'Choose a date') {
      lines.push(`Date: ${displayDate}`);
    }

    const classBits = [];
    if (section) classBits.push(`Section: ${section}`);
    if (subject) classBits.push(`Subject: ${subject}`);
    if (period) classBits.push(`Period: ${period}`);
    if (classBits.length > 0) {
      lines.push(classBits.join(' | '));
    }
    if (faculty) {
      lines.push(`Faculty: ${faculty}`);
    }

    lines.push(`Present: ${presentCount}/${totalCount} (${percentage}%) | Absent: ${absentCount}`);

    if (totalCount > 0) {
      if (absentCount === 0) {
        lines.push('Absent Rolls: None (All present)');
      } else if (presentCount === 0) {
        lines.push('Present Rolls: None');
      } else if (absentCount <= presentCount) {
        const absentCodes = rosterList
          .filter((item) => absentSet.has(item.roll))
          .map((item) => item.code);
        lines.push(`Absent Rolls (${absentCodes.length}): ${absentCodes.join(', ')}`);
      } else {
        const presentCodes = rosterList
          .filter((item) => presentSet.has(item.roll))
          .map((item) => item.code);
        lines.push(`Present Rolls (${presentCodes.length}): ${presentCodes.join(', ')}`);
      }
    }

    if (notes) {
      lines.push(`Notes: ${notes}`);
    }

    return lines.join('\n');
  }

  return {
    parseExcludedRolls,
    formatRollCode,
    parseRosterNames,
    buildRoster,
    parseRollInput,
    toggleRollInText,
    localDateISO,
    formatDisplayDate,
    formatSummaryText,
  };
});
