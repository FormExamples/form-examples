'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  const flagsOf = (s, g) =>
    Array.isArray(g.flaggedIssues) ? g.flaggedIssues : engine.detectFlaggedIssues(s, g);

  // Exercise sectionToClass mappings for 4, 5-2, 5-4, 136.
  for (const [sec, cls] of [
    ['4', 'section-4'],
    ['5-2', 'section-5-2'],
    ['5-4', 'section-5-4'],
    ['136', 'section-136']
  ]) {
    const s = clone((d) => {
      d.recommendation.recommendedSection = sec;
    });
    const g = engine.gradeMentalHealthActAssessment(s);
    assert.equal(g.recommendedSectionClass, cls);
  }

  // Section 3 with unmet mental disorder, unmet risk limb, unmet least-restrictive,
  // unavailable treatment, NR not consulted, >5 day exam gap, no bed, no prior acquaintance.
  {
    const s = clone((d) => {
      d.recommendation.recommendedSection = '3';
      d.recommendation.bedIdentified = 'no';
      d.mentalDisorder.mentalDisorderPresent = 'not-met';
      d.risk.riskToOwnHealth = 'not-met';
      d.risk.riskToOwnSafety = '';
      d.risk.riskToOthers = '';
      d.leastRestrictive.leastRestrictiveMet = 'not-met';
      d.treatment.appropriateTreatmentAvailable = 'not-met';
      d.nearestRelative.nearestRelativeConsulted = 'no';
      d.professionals.doctor1ExaminedAt = '2026-09-01T09:00';
      d.professionals.doctor2ExaminedAt = '2026-09-10T09:00';
      d.professionals.priorAcquaintance = 'no';
    });
    const g = engine.gradeMentalHealthActAssessment(s);
    const flags = flagsOf(s, g);
    for (const id of [
      'F-CRITERIA-NOT-MET-001',
      'F-LEAST-RESTRICTIVE-CONCERN-001',
      'F-APPROPRIATE-TREATMENT-UNAVAILABLE-001',
      'F-NEAREST-RELATIVE-NOT-CONSULTED-001',
      'F-TIME-LIMIT-EXCEEDED-001',
      'F-NO-BED-IDENTIFIED-001',
      'F-NO-PRIOR-ACQUAINTANCE-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected ${id}`);
    }
  }

  // Section 3 with leastRestrictiveMet = 'met' but blank alternatives + NR consulted with objection.
  {
    const s = clone((d) => {
      d.recommendation.recommendedSection = '3';
      d.leastRestrictive.leastRestrictiveMet = 'met';
      d.leastRestrictive.alternativesConsidered = '';
      d.nearestRelative.nearestRelativeConsulted = 'yes';
      d.nearestRelative.nearestRelativeObjection = 'yes';
    });
    const g = engine.gradeMentalHealthActAssessment(s);
    const flags = flagsOf(s, g);
    assert.ok(flags.some((f) => f.id === 'F-LEAST-RESTRICTIVE-CONCERN-002'));
    assert.ok(flags.some((f) => f.id === 'F-NEAREST-RELATIVE-NOT-CONSULTED-002'));
  }
};
