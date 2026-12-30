'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const stable = personas.find((p) => p.name === 'stable-complete-progress-note');
  assert.ok(stable, 'expected stable persona');

  const clone = (mut) => {
    const s = structuredClone(stable.state);
    mut(s);
    return s;
  };

  // SpO2 scale-2 across every band (air vs oxygen) + low SBP, low pulse, low temperature.
  for (const [spo2, delivery, expectedSub] of [
    [82, 'air', 3],
    [84, 'air', 2],
    [86, 'air', 1],
    [90, 'air', 0],
    [96, 'air', 0],
    [94, 'nasal-cannula', 1],
    [96, 'nasal-cannula', 2],
    [98, 'nasal-cannula', 3]
  ]) {
    const s = clone((d) => {
      d.observations.news2Total = null;
      d.observations.spo2Scale = 'scale-2';
      d.observations.oxygenSaturation = spo2;
      d.observations.oxygenDelivery = delivery;
      d.observations.systolicBloodPressure = 95;
      d.observations.pulseRate = 38;
      d.observations.temperatureCelsius = 34.8;
    });
    const r = engine.assess(s);
    // SBP(2) + pulse(3) + temp(3) + O2(0 or 2) + spo2(expectedSub)
    const expectedTotal = 2 + 3 + 3 + (delivery === 'air' ? 0 : 2) + expectedSub;
    assert.equal(r.news2DerivedTotal, expectedTotal);
    assert.equal(r.news2Total, expectedTotal);
    if (expectedTotal >= 9) {
      assert.equal(r.acuityBand, 'critical');
      assert.ok(r.firedRules.some((rule) => rule.id === 'A-NEWS2-CRITICAL'));
    }
  }

  // High SBP (>=220), mild bradycardia (41-50), mild hypothermia (35.1-36.0), plus severe tachycardia (>=131) & hyperpyrexia (>=39.1).
  {
    const s = clone((d) => {
      d.observations.news2Total = null;
      d.observations.systolicBloodPressure = 225;
      d.observations.pulseRate = 45;
      d.observations.temperatureCelsius = 35.5;
    });
    const r = engine.assess(s);
    assert.equal(r.news2DerivedTotal, 5);
    assert.equal(r.acuityBand, 'watch');
  }

  {
    const s = clone((d) => {
      d.observations.news2Total = null;
      d.observations.pulseRate = 135;
      d.observations.temperatureCelsius = 39.5;
    });
    const r = engine.assess(s);
    assert.equal(r.news2DerivedTotal, 5);
    assert.equal(r.acuityBand, 'watch');
  }

  // NEWS2 recorded as not applicable withholds stable (requires author override).
  {
    const s = clone((d) => {
      d.observations.news2Applicable = 'no';
      d.observations.news2Total = null;
    });
    const r = engine.assess(s);
    assert.equal(r.computedAcuityBand, '');
    assert.ok(r.flags.some((f) => f.id === 'F-ACUITY-INCOMPLETE-001'));
  }

  // Escalate markers & safety flags: sepsis without action, new confusion, unactioned abnormal (named + unnamed),
  // deteriorating without escalation, VTE not done, allergy not checked, antimicrobial overdue, no capacity assessment,
  // ceiling undocumented, long stay without EDD, partial completeness, admission-clerking extra required components.
  {
    const s = clone((d) => {
      d.header.noteType = 'admission-clerking';
      d.admission.admissionAt = '2026-08-10T09:00';
      d.header.noteAt = '2026-08-26T08:30';
      d.observations.acvpu = 'confusion';
      d.assessment.newConfusion = 'yes';
      d.assessment.sepsisScreen = 'positive';
      d.investigations.rows = [
        {
          testName: 'Lactate',
          category: 'blood',
          requestedDate: '2026-08-26',
          resultDate: '2026-08-26',
          resultSummary: '4.2 mmol/L',
          abnormal: 'yes',
          actioned: 'no'
        }
      ];
      d.medications.allergyChecked = 'no';
      d.medications.antimicrobialReviewStatus = 'overdue';
      d.risks.vteStatus = 'not-done';
      d.planning.escalationStatus = 'full-escalation';
      d.planning.ceilingOfCare = '';
      d.planning.escalationAction = '';
      d.planning.seniorReviewBy = '';
      d.planning.estimatedDischargeDate = null;
      d.signOff.consentStatus = 'lacks-capacity';
      d.signOff.capacityAssessed = 'no';
    });
    const r = engine.assess(s);
    assert.equal(r.status, 'partial');
    assert.equal(r.acuityBand, 'escalate');
    const ruleIds = new Set(r.firedRules.map((x) => x.id));
    assert.ok(ruleIds.has('A-NEW-CONFUSION'));
    assert.ok(ruleIds.has('A-SEPSIS'));
    assert.ok(ruleIds.has('A-ABNORMAL-UNRESOLVED'));
    const flagIds = new Set(r.flags.map((f) => f.id));
    for (const id of [
      'F-DETERIORATING-NO-ESCALATION-001',
      'F-SEPSIS-NO-ACTION-001',
      'F-VTE-NOT-ASSESSED-001',
      'F-ABNORMAL-NOT-ACTIONED-001',
      'F-ALLERGY-NOT-CHECKED-001',
      'F-NO-SENIOR-REVIEW-001',
      'F-CEILING-UNDOCUMENTED-001',
      'F-ANTIMICROBIAL-OVERDUE-001',
      'F-NO-CAPACITY-ASSESSMENT-001',
      'F-LONG-STAY-NO-EDD-001',
      'F-INCOMPLETE-ENTRY-001'
    ]) {
      assert.ok(flagIds.has(id), `expected flag ${id}`);
    }
    if (typeof engine.requiredComponents === 'function') {
      assert.equal(engine.requiredComponents(s).length, 11);
    }
    if (typeof engine.recommendedComponents === 'function') {
      assert.equal(engine.recommendedComponents(s).length, 1);
    }
  }

  // Unnamed abnormal unactioned investigation + ceilingOfCare without seniorReviewBy on stable note.
  {
    const s = clone((d) => {
      d.investigations.rows = [
        {
          testName: '',
          category: 'blood',
          requestedDate: '2026-08-26',
          resultDate: '2026-08-26',
          resultSummary: 'Raised troponin',
          abnormal: 'yes',
          actioned: 'no'
        }
      ];
    });
    const r = engine.assess(s);
    const f = r.flags.find((x) => x.id === 'F-ABNORMAL-NOT-ACTIONED-001');
    assert.ok(f && f.description.includes('recorded without an action'));
  }

  {
    const s = clone((d) => {
      d.planning.seniorReviewBy = '';
    });
    const r = engine.assess(s);
    const f = r.flags.find((x) => x.id === 'F-NO-SENIOR-REVIEW-001');
    assert.ok(f && f.description.includes('ceiling-of-care'));
  }

  // Critical deterioration markers: arrestCall, criticalCareReferral, newOrganSupport.
  {
    const s = clone((d) => {
      d.assessment.arrestCall = 'cardiac';
      d.assessment.criticalCareReferral = 'yes';
      d.assessment.newOrganSupport = 'vasopressors';
    });
    const r = engine.assess(s);
    assert.equal(r.acuityBand, 'critical');
    const ruleIds = new Set(r.firedRules.map((x) => x.id));
    assert.ok(ruleIds.has('A-ARREST'));
    assert.ok(ruleIds.has('A-CRITICAL-CARE'));
    assert.ok(ruleIds.has('A-ORGAN-SUPPORT'));
  }

  // Derived NEWS2 (news2Total === null): clearing any single vital parameter withholds stable.
  for (const field of [
    'respiratoryRate',
    'oxygenSaturation',
    'oxygenDelivery',
    'systolicBloodPressure',
    'pulseRate',
    'acvpu',
    'temperatureCelsius'
  ]) {
    const s = clone((d) => {
      d.observations.news2Total = null;
      d.observations[field] = typeof d.observations[field] === 'string' ? '' : null;
    });
    const r = engine.assess(s);
    assert.equal(r.computedAcuityBand, '');
    assert.ok(r.flags.some((f) => f.id === 'F-ACUITY-INCOMPLETE-001'));
  }
};
