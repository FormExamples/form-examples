'use strict';

const assert = require('node:assert/strict');

const pick = (state, prefix, names) =>
  Object.fromEntries(
    names.map((n) => [n, state[prefix ? prefix + n[0].toUpperCase() + n.slice(1) : n]])
  );
const num = (v) => (v === '' || v == null ? null : Number(v));

function toSvelte(s) {
  const recurrence = pick(s, 'recurring', [
    'frequency',
    'intervalCount',
    'byDayOfWeek',
    'byDayOfMonth',
    'bySetPosition',
    'byMonthOfYear',
    'seriesCount',
    'seriesUntil'
  ]);
  recurrence.intervalCount = num(recurrence.intervalCount);
  recurrence.seriesCount = num(recurrence.seriesCount);
  return {
    organizer: pick(s, 'organizer', ['name', 'email', 'role', 'organisation', 'team', 'timezone']),
    meta: pick(s, '', ['status', 'title', 'purpose', 'longDescription', 'category', 'visibility']),
    invitation: pick(s, '', [
      'scheduledStartAt',
      'scheduledEndAt',
      'timezone',
      'location',
      'videoUrl',
      'phoneNumber',
      'dialInCode',
      'joiningInstructions',
      'calendarUid'
    ]),
    agenda: s.agenda,
    participants: s.participants,
    resources: s.resources,
    recurrence,
    summary: pick(s, '', ['summary', 'actualStartAt', 'actualEndAt']),
    results: pick(s, '', ['actionItems', 'outputs', 'outcomes']),
    signoff: pick(s, '', ['overallResult', 'additionalNotes', 'signedByName', 'signedAt'])
  };
}

module.exports = (engine, personas, stack) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const adapt = (s) => (stack === 'svelte' ? toSvelte(s) : s);

  // HTML blank-meeting factory helper.
  if (typeof engine.emptyMeeting === 'function') {
    const empty = engine.emptyMeeting();
    assert.equal(empty.status, 'draft');
    const g = engine.validateMeeting(empty);
    assert.equal(g.completionStatus, 'planned');
  }

  // Completed meeting without summary -> R-NO-SUMMARY & F-NO-SUMMARY, incomplete.
  {
    const s = structuredClone(base.state);
    s.status = 'completed';
    s.summary = '';
    const g = engine.validateMeeting(adapt(s));
    assert.equal(g.completionStatus, 'incomplete');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-NO-SUMMARY'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-NO-SUMMARY'));
  }

  // In-progress meeting -> completionStatus 'in-progress'.
  {
    const s = structuredClone(base.state);
    s.status = 'in-progress';
    const g = engine.validateMeeting(adapt(s));
    assert.equal(g.completionStatus, 'in-progress');
  }
};
