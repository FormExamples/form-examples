'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Missing clinician name, profession, practice address, non-medical reason;
  // may_be_fit with 0 adaptations and no comments; self-cert period (<7 days);
  // safeguarding, private practice, secondary care discharge.
  {
    const d = structuredClone(personas[0].state);
    d.clinician.name = '';
    d.clinician.profession = '';
    d.clinician.isPrivatePractice = 'yes';
    d.medicalPractice.postalAddressAsFullText = '';
    d.isNonMedical = 'yes';
    d.fitnessForWork = 'may_be_fit';
    d.adaptationPhasedReturn = 'no';
    d.adaptationAlteredHours = 'no';
    d.adaptationAmendedDuties = 'no';
    d.adaptationWorkplaceAdaptations = 'no';
    d.comments = '';
    d.periodType = 'duration';
    d.periodDurationValue = 4;
    d.periodDurationUnit = 'days';
    d.safeguardingConcern = 'yes';
    d.issueSetting = 'secondary_care_discharge';
    const r = engine.gradeFitNote(d);
    assert.equal(r.isValid, 'no');
    assert.equal(r.recommendation, 'review_for_validity');
    assert.equal(r.adaptationIntensity, 'none');
    assert.equal(r.periodCompliance, 'self_cert_range');
    const flagIds = new Set(r.safetyFlags.map((f) => f.flagId));
    assert.ok(flagIds.has('F-VALID-NAME'));
    assert.ok(flagIds.has('F-VALID-PROFESSION'));
    assert.ok(flagIds.has('F-VALID-PRACTICE'));
    assert.ok(flagIds.has('F-NON-MEDICAL'));
    assert.ok(flagIds.has('F-ADAPT-NONE'));
    assert.ok(flagIds.has('F-NO-COMMENTS'));
    assert.ok(flagIds.has('F-SELF-CERT'));
    assert.ok(flagIds.has('F-SAFEGUARDING'));
    assert.ok(flagIds.has('F-PRIVATE'));
    assert.ok(flagIds.has('F-DISCHARGE'));
  }

  // Adaptation intensities: light (1), substantial (3), comprehensive (4),
  // plus driving restriction in comments and very_long_term (>180 days) -> refer_access_to_work.
  {
    const d = structuredClone(personas[0].state);
    d.fitnessForWork = 'may_be_fit';
    d.adaptationPhasedReturn = 'yes';
    d.adaptationAlteredHours = 'no';
    d.adaptationAmendedDuties = 'no';
    d.adaptationWorkplaceAdaptations = 'no';
    d.comments = 'Patient should not drive for 4 weeks.';
    const r1 = engine.gradeFitNote(d);
    assert.equal(r1.adaptationIntensity, 'light');
    assert.ok(r1.safetyFlags.some((f) => f.flagId === 'F-DRIVING'));

    d.adaptationAlteredHours = 'yes';
    d.adaptationAmendedDuties = 'yes';
    const r3 = engine.gradeFitNote(d);
    assert.equal(r3.adaptationIntensity, 'substantial');
    assert.equal(r3.recommendation, 'refer_occupational_health');

    d.adaptationWorkplaceAdaptations = 'yes';
    d.periodType = 'duration';
    d.periodDurationValue = 200;
    d.periodDurationUnit = 'days';
    const r4 = engine.gradeFitNote(d);
    assert.equal(r4.adaptationIntensity, 'comprehensive');
    assert.equal(r4.periodCompliance, 'very_long_term');
    assert.equal(r4.recommendation, 'refer_access_to_work');
  }

  // Valid not_fit note exceeding initial 3-month max within first 6 months (no auto-disability) -> refer_employment_advisor.
  {
    const d = structuredClone(personas[0].state);
    d.fitnessForWork = 'not_fit';
    d.isAutomaticDisability = 'no';
    d.diagnosisText = 'Lumbar disc prolapse';
    d.conditionFirstRecordedDate = '2026-08-01';
    d.assessmentDate = '2026-09-01';
    d.periodType = 'duration';
    d.periodDurationValue = 100;
    d.periodDurationUnit = 'days';
    const r = engine.gradeFitNote(d);
    assert.equal(r.periodCompliance, 'exceeds_initial_max');
    assert.equal(r.recommendation, 'refer_employment_advisor');
  }
};
