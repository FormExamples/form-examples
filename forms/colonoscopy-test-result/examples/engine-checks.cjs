'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-screening-colonoscopy-to-caecum-complete');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });
  const flag = (g, id) => g.flags.find((f) => f.flagId === 'F-' + id);

  // Required omissions withhold a normal result.
  for (const field of [
    'procedure',
    'extentReached',
    'bowelPreparationQuality',
    'complication',
    'findingsNarrative',
    'impression',
    'normalExamination'
  ]) {
    const blanks =
      field === 'normalExamination'
        ? [null, undefined, false]
        : field === 'findingsNarrative' || field === 'impression'
          ? [null, undefined, '   ']
          : [null, undefined, '   ', 'unknown'];
    for (const blank of blanks) {
      const g = grade({ [field]: blank });
      assert.equal(g.resultClassification, '', field);
      assert.equal(g.abnormalitySeverity, '', field);
      assert.equal(g.reportingCategory, '', field);
      assert.equal(g.followUpUrgency, '', field);
      assert.equal(g.recommendation, '', field);
      assert.equal(flag(g, 'INCOMPLETE-REPORT-001').priority, 'medium');
    }
  }

  // Invalid polyp numbers withhold a normal result; zero counts / sizes stay normal.
  for (const change of [
    { polypCount: -1 },
    { polypCount: 1.5 },
    { polypCount: 201 },
    { polypCount: '2' },
    { largestPolypMm: -0.1 },
    { largestPolypMm: 200.1 },
    { largestPolypMm: NaN },
    { largestPolypMm: Infinity }
  ]) {
    const g = grade(change);
    assert.equal(g.resultClassification, '');
    assert.equal(flag(g, 'INCOMPLETE-REPORT-001').priority, 'medium');
  }
  assert.equal(grade({ polypCount: 0, largestPolypMm: 0 }).resultClassification, 'normal');

  // Optional context lowers completeness without withholding a normal result.
  const optional = grade({ clinicalHistory: null, recommendedFollowUp: undefined });
  assert.equal(optional.resultClassification, 'normal');
  assert.equal(optional.reportCompletenessPercent, 60);

  // Incomplete extent, poor prep, and limiting complications yield inconclusive without raised findings.
  const incompleteExtent = grade({ extentReached: 'incomplete', normalExamination: false });
  assert.equal(incompleteExtent.resultClassification, 'inconclusive');
  assert.equal(incompleteExtent.abnormalitySeverity, '');
  assert.equal(incompleteExtent.reportingCategory, 'indeterminate');
  assert.equal(incompleteExtent.followUpUrgency, 'recommended');
  assert.equal(incompleteExtent.recommendation, 'further-imaging');
  assert.equal(incompleteExtent.firedRules[0].ruleId, 'R-CLASS-INCONCLUSIVE-01');
  assert.equal(flag(incompleteExtent, 'INADEQUATE-TECHNIQUE-001').priority, 'medium');

  const poorAndIncomplete = grade({ extentReached: 'incomplete', bowelPreparationQuality: 'poor' });
  assert.equal(flag(poorAndIncomplete, 'INADEQUATE-TECHNIQUE-001').priority, 'high');

  for (const change of [
    { bowelPreparationQuality: 'poor' },
    { complication: 'bleeding' },
    { complication: 'other' }
  ]) {
    const g = grade(change);
    assert.equal(g.resultClassification, 'inconclusive');
    assert.equal(g.abnormalitySeverity, '');
    assert.equal(g.reportingCategory, 'indeterminate');
    assert.equal(g.firedRules[0].ruleId, 'R-CLASS-INCONCLUSIVE-02');
    assert.equal(
      flag(g, 'INADEQUATE-TECHNIQUE-001').priority,
      change.complication === 'bleeding' ? 'high' : 'medium'
    );
  }

  // Raised findings take precedence over incomplete extent, poor prep, or complications.
  const largePolyp = grade({ largestPolypMm: 20, extentReached: 'incomplete', bowelPreparationQuality: 'poor' });
  assert.equal(largePolyp.resultClassification, 'abnormal');
  assert.equal(largePolyp.abnormalitySeverity, 'major');
  assert.equal(largePolyp.reportingCategory, 'large-polyp');
  assert.equal(largePolyp.followUpUrgency, 'urgent');
  assert.equal(largePolyp.recommendation, 'specialist-referral');

  const lowRiskPolyp = grade({ polypectomyPerformed: true, originatingRequestReference: null });
  assert.equal(lowRiskPolyp.resultClassification, 'abnormal');
  assert.equal(lowRiskPolyp.abnormalitySeverity, 'moderate');
  assert.equal(lowRiskPolyp.reportingCategory, 'low-risk-surveillance');
  assert.ok(flag(lowRiskPolyp, 'MISSING-MEASUREMENT-001'));
  assert.ok(flag(lowRiskPolyp, 'UNEXPECTED-FINDING-001'));

  assert.equal(grade({ polypCount: 3 }).reportingCategory, 'high-risk-surveillance');
  assert.equal(grade({ largestPolypMm: 10 }).reportingCategory, 'high-risk-surveillance');
  assert.equal(grade({ polypCount: 1, largestPolypMm: 5 }).reportingCategory, 'low-risk-surveillance');

  const bleedingSource = grade({ bleedingSourceIdentified: true });
  assert.equal(bleedingSource.abnormalitySeverity, 'moderate');
  assert.equal(flag(bleedingSource, 'ABNORMAL-ACTION-001').priority, 'high');

  const ibd = grade({ inflammationIbd: true });
  assert.equal(ibd.abnormalitySeverity, 'moderate');
  assert.equal(flag(ibd, 'URGENT-REFERRAL-001').priority, 'medium');

  const angio = grade({ angiodysplasia: true });
  assert.equal(angio.abnormalitySeverity, 'moderate');
  assert.equal(flag(angio, 'URGENT-REFERRAL-001').priority, 'medium');

  // Isolated diverticulosis fires R-CLASS-ABNORMAL-02; combined fires R-CLASS-ABNORMAL-01.
  const divertic = grade({ diverticulosis: true, normalExamination: false });
  assert.equal(divertic.resultClassification, 'abnormal');
  assert.equal(divertic.abnormalitySeverity, 'minor');
  assert.equal(divertic.reportingCategory, 'incidental');
  assert.equal(divertic.followUpUrgency, 'recommended');
  assert.equal(divertic.recommendation, 'routine-follow-up');
  assert.equal(divertic.firedRules[0].ruleId, 'R-CLASS-ABNORMAL-02');
  assert.equal(flag(divertic, 'INCIDENTAL-FINDING-001').priority, 'low');

  const combined = grade({ diverticulosis: true, inflammationIbd: true });
  assert.equal(combined.firedRules[0].ruleId, 'R-CLASS-ABNORMAL-01');
  assert.equal(combined.abnormalitySeverity, 'moderate');

  // Critical findings (mass or perforation) auto-escalate even when incomplete.
  for (const change of [{ massLesion: true }, { complication: 'perforation' }]) {
    const g = grade({ ...change, impression: null, criticalResultCommunicated: false });
    assert.equal(g.resultClassification, 'critical');
    assert.equal(g.abnormalitySeverity, 'major');
    assert.equal(g.followUpUrgency, 'critical-alert');
    assert.equal(g.recommendation, 'urgent-review');
    assert.ok(flag(g, 'CRITICAL-RESULT-001'));
    assert.ok(flag(g, 'CRITICAL-RESULT-002'));
    assert.ok(!flag(grade({ ...change, criticalResultCommunicated: true }), 'CRITICAL-RESULT-002'));
  }

  // Direct axis check for critical classification fallback in gradeFollowUp.
  const criticalFu = engine.gradeFollowUp(state, 'critical', 'major');
  assert.equal(criticalFu.followUpUrgency, 'critical-alert');
  assert.equal(criticalFu.firedRules[0].ruleId, 'R-FU-CRITICAL-01');
};
