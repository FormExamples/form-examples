'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'routine-early-menopause-hip-and-spine-complete');
  function grade(changes) {
    const data = structuredClone(state);
    for (const [key, value] of Object.entries(changes)) {
      Object.values(data).find((section) => Object.hasOwn(section, key))[key] = value;
    }
    return engine.calculateGrade(data);
  }
  const flag = (g, id) => g.flags.find((item) => item.flagId === 'F-' + id);
  const rule = (g, id) => g.firedRules.some((item) => item.ruleId === id);

  for (const [score, band] of [
    [3, 'usually-not-appropriate'],
    [4, 'may-be-appropriate'],
    [7, 'usually-appropriate']
  ]) {
    assert.equal(engine.appropriatenessBand(score), band);
  }

  // Appropriateness pairings and FRAX adjustments.
  assert.equal(grade({ primaryIndication: 'early-menopause', scanRegion: 'spine' }).appropriatenessBand, 'may-be-appropriate');
  assert.equal(grade({ primaryIndication: 'other', scanRegion: 'hip' }).appropriatenessBand, 'may-be-appropriate');
  assert.ok(flag(grade({ primaryIndication: 'other', scanRegion: 'hip' }), 'OTHER-001'));
  const mismatch = grade({ primaryIndication: 'monitoring-treatment', scanRegion: 'forearm' });
  assert.equal(mismatch.appropriatenessBand, 'usually-not-appropriate');
  assert.equal(mismatch.recommendation, 'query-referrer');
  const lowFrax = grade({ primaryIndication: 'osteoporosis-screening', fraxMajorFracturePercent: 4 });
  assert.equal(lowFrax.appropriatenessScore, 6);
  assert.ok(rule(lowFrax, 'R-APPROP-FRAX-LOW'));
  const highFrax = grade({ primaryIndication: 'osteoporosis-screening', fraxMajorFracturePercent: 20 });
  assert.equal(highFrax.appropriatenessScore, 9);
  assert.ok(rule(highFrax, 'R-APPROP-FRAX-ABOVE-THRESHOLD'));

  // Whole-body moderate radiation dose.
  const wholeBody = grade({ scanRegion: 'whole-body', primaryIndication: 'other' });
  assert.equal(wholeBody.radiationDoseBand, 'moderate');
  assert.ok(rule(wholeBody, 'R-SAFETY-WHOLE-BODY-MODERATE'));

  // Missing/invalid required fields withhold routine triage and query referrer.
  for (const change of [
    { primaryIndication: '' },
    { primaryIndication: 'unknown' },
    { clinicalQuestion: '   ' },
    { scanRegion: '' },
    { scanRegion: 'unknown' },
    { fraxMajorFracturePercent: null },
    { fraxMajorFracturePercent: -1 },
    { fraxMajorFracturePercent: 101 },
    { givenName: '' },
    { familyName: ' ' },
    { nhsNumber: '' },
    { dateOfBirth: '2001-02-29' },
    { clinicianName: '' },
    { referralDate: '2025-13-01' },
    { urgency: '' },
    { urgency: 'unknown' },
    { pregnancyStatus: '' },
    { pregnancyStatus: 'unknown' },
    { previousFragilityFracture: null },
    { longTermSteroids: undefined },
    { parentalHipFracture: null },
    { weightKg: 0 },
    { weightKg: 501 },
    { previousDexa: 'osteopenia', previousDexaDate: '' },
    { previousDexa: 'unknown-status' },
    { previousDexa: 'none', previousDexaDate: 'bad-date' },
    { requestedByDate: '2026-02-30' }
  ]) {
    const g = grade(change);
    assert.equal(g.triageTier, '', JSON.stringify(change));
    assert.equal(g.recommendation, 'query-referrer', JSON.stringify(change));
    assert.ok(flag(g, 'INCOMPLETE-REQUEST-001'), JSON.stringify(change));
  }

  // Missing pregnancy status or scan region withholds radiation dose band.
  assert.equal(grade({ pregnancyStatus: '' }).radiationDoseBand, '');
  assert.ok(rule(grade({ pregnancyStatus: '' }), 'R-SAFETY-PREGNANCY-UNKNOWN'));
  assert.equal(grade({ scanRegion: '' }).radiationDoseBand, '');
  assert.ok(rule(grade({ scanRegion: '' }), 'R-SAFETY-UNKNOWN'));

  // Known/possible pregnancy redirects even when scanRegion is blank.
  for (const pregnancyStatus of ['pregnant', 'possible']) {
    const g = grade({ pregnancyStatus, scanRegion: '' });
    assert.equal(g.radiationDoseBand, 'high');
    assert.equal(g.recommendation, 'redirect');
    assert.ok(flag(g, 'PREGNANCY-001'));
  }

  // Urgent escalations are preserved on incomplete requests.
  for (const change of [
    { previousFragilityFracture: true },
    { fraxMajorFracturePercent: 30 },
    { longTermSteroids: true },
    { urgency: 'urgent' }
  ]) {
    const g = grade({ ...change, clinicalQuestion: '' });
    assert.equal(g.triageTier, 'urgent');
    assert.equal(g.recommendation, 'query-referrer');
  }

  // Duplicate recent DEXA flag (within 730 days, non-monitoring).
  const dup = grade({ previousDexa: 'osteopenia', previousDexaDate: '2025-10-01' });
  assert.ok(flag(dup, 'DUPLICATE-RECENT-DEXA-001'));
  const monitoring = grade({
    primaryIndication: 'monitoring-treatment',
    previousDexa: 'osteopenia',
    previousDexaDate: '2025-10-01'
  });
  assert.ok(!flag(monitoring, 'DUPLICATE-RECENT-DEXA-001'));
  const oldPrior = grade({ previousDexa: 'normal', previousDexaDate: '2020-01-01' });
  assert.ok(!flag(oldPrior, 'DUPLICATE-RECENT-DEXA-001'));
};
