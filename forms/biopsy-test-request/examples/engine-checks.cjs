'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'two-week-wait-suspected-malignancy-skin-punch-complete');
  function grade(changes) {
    const data = structuredClone(state);
    for (const [section, fields] of Object.entries(changes)) Object.assign(data[section], fields);
    return engine.calculateGrade(data);
  }

  for (const [primaryIndication, score, rule] of [
    ['', null, 'UNSPECIFIED'],
    ['suspected-infection', 5, 'SUSPECTED-INFECTION-PLAUSIBLE'],
    ['other', 5, 'OTHER'],
    ['lymphadenopathy', 2, 'LYMPHADENOPATHY-MISMATCH']
  ]) {
    const g = grade({ indication: { primaryIndication } });
    assert.equal(g.appropriatenessScore, score);
    assert.equal(g.appropriatenessBand, score === null ? '' : engine.appropriatenessBand(score));
    assert.equal(g.firedRules[0].ruleId, 'R-APPROP-' + rule);
    assert.equal(g.recommendation, score === 5 ? 'accept' : 'query-referrer');
  }
  assert.equal(engine.appropriatenessBand(7), 'usually-appropriate');
  assert.equal(engine.appropriatenessBand(4), 'may-be-appropriate');
  assert.equal(engine.appropriatenessBand(3), 'usually-not-appropriate');

  for (const biopsySite of ['skin', 'thyroid', 'breast', 'bone-marrow']) {
    const procedure = { biopsySite };
    const g = grade({ procedure, bleeding: { inr: null, plateletCount: null } });
    assert.equal(g.bleedingRiskBand, 'low', biopsySite);
    assert.equal(g.recommendation, 'accept');
    const raised = grade({ procedure, bleeding: { plateletCount: 49 } });
    assert.equal(raised.bleedingRiskBand, 'high');
    assert.equal(raised.recommendation, 'query-referrer');
    assert.ok(raised.flags.some((f) => f.flagId === 'F-THROMBOCYTOPENIA-001' && f.priority === 'high'));
  }

  const procedure = { biopsySite: 'liver', biopsyMethod: 'core-needle' };
  for (const blank of [undefined, null, '', '  ', NaN, Infinity, -1, 'invalid']) {
    const g = grade({ procedure, bleeding: { inr: blank } });
    assert.equal(g.bleedingRiskBand, '');
    assert.match(g.anticoagulantAction, /Not assessed/);
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001' && f.description.includes('INR')));
  }
  for (const [bleeding, band, rule] of [
    [{ inr: '1.3' }, 'moderate', 'INR-BORDERLINE'],
    [{ inr: 1.5 }, 'high', 'INR-HIGH'],
    [{ plateletCount: 50 }, 'moderate', 'PLATELETS-BORDERLINE'],
    [{ plateletCount: 0 }, 'high', 'PLATELETS-LOW'],
    [{ takingAntiplatelet: true, antiplateletAgent: 'Example' }, 'moderate', 'ANTIPLATELET'],
    [{ bleedingDisorder: true }, 'high', 'DISORDER']
  ]) {
    const g = grade({ bleeding: { ...bleeding, screenComplete: false } });
    assert.equal(g.bleedingRiskBand, band);
    assert.equal(g.provisional, band === 'moderate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-BLEED-' + rule));
    assert.equal(g.recommendation, 'query-referrer');
  }
  const emergency = grade({
    indication: { clinicalQuestion: '  ' }, triage: { urgency: 'emergency' },
    bleeding: { immunosuppressed: true, bleedingDisorder: true }
  });
  assert.equal(emergency.triageTier, 'emergency');
  assert.equal(emergency.twoWeekWaitEligible, true);
  assert.equal(emergency.recommendation, 'query-referrer');
  assert.equal(emergency.completenessPercent, 82);
  for (const id of ['F-MISSING-CLINICAL-QUESTION-001', 'F-IMMUNOSUPPRESSION-001', 'F-COAGULOPATHY-001']) {
    assert.ok(emergency.flags.some((f) => f.flagId === id), id);
  }
  const partial = grade({
    clinician: { referralDate: '' }, patient: { nhsNumber: '', dateOfBirth: '' },
    lesion: { lesionDescription: '' }
  });
  assert.equal(partial.completenessPercent, 76);
  assert.equal(partial.recommendation, 'accept');
};
