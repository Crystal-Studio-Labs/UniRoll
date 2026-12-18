const test = require('node:test');
const assert = require('node:assert/strict');

const parser = require('../js/parser.js');
const config = require('../js/config.js');

test('parser exposes UMD attachment on globalThis.UniRoll.parser', () => {
  assert.equal(globalThis.UniRoll.parser, parser);
});

test('parseExcludedRolls parses single numbers, ranges, and ignores malformed or reversed tokens', () => {
  const excluded = parser.parseExcludedRolls('13, 27-29; 35..37  40 - 41, 20-15, 1.5, abc');
  assert.deepEqual([...excluded].sort((a, b) => a - b), [13, 27, 28, 29, 35, 36, 37, 40, 41]);
  assert.equal(parser.parseExcludedRolls('').size, 0);
  assert.equal(parser.parseExcludedRolls(null).size, 0);
});

test('formatRollCode formats prefixes and zero padding cleanly', () => {
  assert.equal(parser.formatRollCode(5), '5');
  assert.equal(parser.formatRollCode(5, '24CSE', 2), '24CSE05');
  assert.equal(parser.formatRollCode(52, '24CSE', 2), '24CSE52');
  assert.equal(parser.formatRollCode(0, 'R-', 3), 'R-000');
});

test('parseRosterNames supports delimited, prefixed, and sequential lines without breaking hyphenated names', () => {
  const rosterText = [
    'Roll, Name',
    '1, Aarav Sharma',
    '2 - Priya Nair',
    '3: Rohan Verma',
    '24CSE04 Diya Patel',
    '05\t"Meera Iyer"',
  ].join('\n');

  const map = parser.parseRosterNames(rosterText);
  assert.equal(map.get(1), 'Aarav Sharma');
  assert.equal(map.get('1'), 'Aarav Sharma');
  assert.equal(map.get(2), 'Priya Nair');
  assert.equal(map.get(3), 'Rohan Verma');
  assert.equal(map.get(4), 'Diya Patel');
  assert.equal(map.get('24cse04'), 'Diya Patel');
  assert.equal(map.get(5), 'Meera Iyer');
  assert.equal(map.get('05'), 'Meera Iyer');

  const sequential = parser.parseRosterNames('Alice Johnson\nJean-Luc Picard\nBob Smith');
  assert.equal(sequential.get(1), 'Alice Johnson');
  assert.equal(sequential.get(2), 'Jean-Luc Picard');
  assert.equal(sequential.get(3), 'Bob Smith');
});

test('buildRoster skips excluded rolls, maps names, and caps active items at 500', () => {
  const roster = parser.buildRoster({
    ...config.DEFAULT_PRESET,
    startRoll: 1,
    endRoll: 6,
    prefix: '24CSE',
    zeroPad: 2,
    excludedRolls: '3, 5',
    rosterText: '24CSE01, Aarav\n2, Priya\n6, Kiran',
  });

  assert.deepEqual(roster, [
    { roll: 1, code: '24CSE01', name: 'Aarav' },
    { roll: 2, code: '24CSE02', name: 'Priya' },
    { roll: 4, code: '24CSE04', name: '' },
    { roll: 6, code: '24CSE06', name: 'Kiran' },
  ]);

  const huge = parser.buildRoster({ startRoll: 1, endRoll: 10000, excludedRolls: '1-50' });
  assert.equal(huge.length, 500);
  assert.equal(huge[0].roll, 51);
  assert.equal(huge[499].roll, 550);
});

test('parseRollInput supports numeric/prefixed tokens & ranges, strict validation, and absent mode', () => {
  const roster = parser.buildRoster({
    ...config.DEFAULT_PRESET,
    startRoll: 1,
    endRoll: 20,
    prefix: '24CSE',
    zeroPad: 2,
    excludedRolls: '13',
  });

  const res = parser.parseRollInput(
    '24CSE01-24CSE03, 24cse05; 07 8..10 10 13 25 1.5 12abc 10-5 24ECE02',
    roster,
    'present',
  );

  assert.deepEqual([...res.enteredSet].sort((a, b) => a - b), [1, 2, 3, 5, 7, 8, 9, 10]);
  assert.equal(res.presentCount, 8);
  assert.equal(res.absentCount, 11);
  assert.equal(res.totalCount, 19);
  assert.equal(res.percentage, 42);
  assert.equal(res.duplicates, 1);
  assert.deepEqual(res.excludedTokens, ['13']);
  assert.deepEqual(res.outOfRangeTokens, ['25']);
  assert.deepEqual(res.invalidTokens, ['1.5', '12abc', '10-5', '24ECE02']);
  assert.ok(res.messages.length >= 4);

  // Absent mode flips enteredSet into absentSet.
  const absentMode = parser.parseRollInput('24CSE02, 4', roster, 'absent');
  assert.deepEqual([...absentMode.absentSet].sort((a, b) => a - b), [2, 4]);
  assert.equal(absentMode.absentCount, 2);
  assert.equal(absentMode.presentCount, 17);
  assert.equal(absentMode.presentSet.has(2), false);
  assert.equal(absentMode.presentSet.has(1), true);

  // Empty absent mode means 100% present.
  const allPresent = parser.parseRollInput('', roster, 'absent');
  assert.equal(allPresent.presentCount, 19);
  assert.equal(allPresent.absentCount, 0);
  assert.equal(allPresent.percentage, 100);
});

test('parseRollInput handles hyphenated prefixes and manually constructed rosters safely', () => {
  const hyphenRoster = parser.buildRoster({
    startRoll: 1,
    endRoll: 10,
    prefix: 'CS-',
    zeroPad: 2,
  });
  const hyphenRes = parser.parseRollInput('CS-01-CS-04, CS-07, CS-09-CS-06', hyphenRoster, 'present');
  assert.deepEqual([...hyphenRes.enteredSet].sort((a, b) => a - b), [1, 2, 3, 4, 7]);
  assert.deepEqual(hyphenRes.invalidTokens, ['CS-09-CS-06']);

  // Zero-indexed startRoll and prefixed range spanning an excluded roll.
  const zeroRoster = parser.buildRoster({ startRoll: 0, endRoll: 5, prefix: 'R', zeroPad: 2, excludedRolls: '3' });
  const zeroRes = parser.parseRollInput('R00-R04', zeroRoster, 'present');
  assert.deepEqual([...zeroRes.enteredSet].sort((a, b) => a - b), [0, 1, 2, 4]);
  assert.deepEqual(zeroRes.excludedTokens, ['R03']);
  assert.equal(parser.toggleRollInText('R00 R01', 2, zeroRoster, false), 'R00-R02');

  // Hand-crafted roster without _meta from buildRoster.
  const manualRoster = [
    { roll: 1, code: '24CSE01', name: '' },
    { roll: 2, code: '24CSE02', name: '' },
    { roll: 4, code: '24CSE04', name: '' },
  ];
  const manualRes = parser.parseRollInput('24CSE01, 3, 5, 24ECE02', manualRoster);
  assert.deepEqual([...manualRes.enteredSet], [1]);
  assert.deepEqual(manualRes.excludedTokens, ['3']);
  assert.deepEqual(manualRes.outOfRangeTokens, ['5']);
  assert.deepEqual(manualRes.invalidTokens, ['24ECE02']);
});

test('toggleRollInText toggles rolls cleanly, sorts ascending, and condenses runs of >= 3', () => {
  const plainRoster = parser.buildRoster({ startRoll: 1, endRoll: 12 });
  assert.equal(parser.toggleRollInText('1 2 4 6', 3, plainRoster, false), '1-4 6');
  assert.equal(parser.toggleRollInText('1-4 6', 2, plainRoster, true), '1 3 4 6');
  assert.equal(parser.toggleRollInText('1 2', 3, plainRoster), '1-3');
  assert.equal(parser.toggleRollInText('1-3', 3, plainRoster), '1 2');
  assert.equal(parser.toggleRollInText('5', 5, plainRoster, true), '');

  const prefixedRoster = parser.buildRoster({ startRoll: 1, endRoll: 10, prefix: '24CSE', zeroPad: 2 });
  assert.equal(parser.toggleRollInText('1 2 5', 3, prefixedRoster, false), '24CSE01-24CSE03 24CSE05');
});

test('localDateISO and formatDisplayDate handle local dates and guard invalid dates', () => {
  const localMidnight = new Date(2026, 0, 1, 0, 5, 0);
  assert.equal(parser.localDateISO(localMidnight), '2026-01-01');

  assert.equal(parser.formatDisplayDate(''), 'Choose a date');
  assert.equal(parser.formatDisplayDate(null), 'Choose a date');
  assert.equal(parser.formatDisplayDate('2026-02-30'), 'Choose a date');
  assert.equal(parser.formatDisplayDate('not-a-date'), 'Choose a date');

  const formatted = parser.formatDisplayDate('2026-12-18', 'en-US');
  assert.match(formatted, /December/);
  assert.match(formatted, /18/);
  assert.match(formatted, /2026/);
});

test('formatSummaryText outputs clean summary with absent or present list depending on majority', () => {
  const roster = parser.buildRoster({ startRoll: 1, endRoll: 6, prefix: 'CS', zeroPad: 2 });
  const parsedMostlyPresent = parser.parseRollInput('1-5', roster, 'present');
  const summary1 = parser.formatSummaryText(
    {
      institutionName: 'Srusti Academy',
      department: 'CSE',
      date: '2026-12-18',
      section: 'C',
      subject: 'DBMS',
      faculty: 'Dr. Das',
      period: '2nd',
      notes: 'Lab batch 1',
    },
    roster,
    parsedMostlyPresent,
  );
  assert.match(summary1, /Srusti Academy — CSE/);
  assert.match(summary1, /Section: C \| Subject: DBMS \| Period: 2nd/);
  assert.match(summary1, /Faculty: Dr\. Das/);
  assert.match(summary1, /Present: 5\/6 \(83%\) \| Absent: 1/);
  assert.match(summary1, /Absent Rolls \(1\): CS06/);
  assert.match(summary1, /Notes: Lab batch 1/);

  // Nested context & fewer present than absent.
  const parsedMostlyAbsent = parser.parseRollInput('2, 4', roster, 'present');
  const summary2 = parser.formatSummaryText(
    {
      branding: { institutionName: 'Demo Univ', department: '' },
      preset: { section: 'A', subject: 'Math', faculty: '', period: '' },
      date: '2026-12-18',
    },
    roster,
    parsedMostlyAbsent,
  );
  assert.match(summary2, /^Demo Univ\n/);
  assert.match(summary2, /Present Rolls \(2\): CS02, CS04/);
});
