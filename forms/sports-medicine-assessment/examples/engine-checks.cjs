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

  // High-contact sport, low BMI + full RED-S triad, cardiovascular, neuro, skin, vision, MSK, history, load, allergy flags.
  {
    const s = clone((d) => {
      d.demographics.bmi = 16.3;
      d.sportPositionDetails.contactLevel = 'high';
      d.sportPositionDetails.hoursPerWeek = 24;
      d.sportPositionDetails.previousClearanceIssue = 'yes';
      d.sportPositionDetails.previousClearanceDetails = 'Prior ECG follow-up';
      d.medicalHistory.heatIllnessHistory = 'yes';
      d.medicalHistory.sickleCellTraitOrDisease = 'yes';
      d.medicalHistory.allergiesKnown = 'yes';
      d.medicalHistory.allergyDetails = '';
      d.cardiovascularScreening.unexplainedSyncope = 'yes';
      d.cardiovascularScreening.highBloodPressureDiagnosis = 'yes';
      d.familyHistory.suddenCardiacDeathUnder50 = 'yes';
      d.familyHistory.suddenCardiacDeathRelation = 'Uncle';
      d.familyHistory.hypertrophicCardiomyopathy = 'yes';
      d.neurologicalConcussionBaseline.concussionLastSixMonths = 'yes';
      d.neurologicalConcussionBaseline.totalConcussions = 3;
      d.neurologicalConcussionBaseline.ongoingPostConcussiveSymptoms = 'yes';
      d.menstrualHistoryREDS.applicable = true;
      d.menstrualHistoryREDS.amenorrhoeaSixMonths = 'yes';
      d.menstrualHistoryREDS.restrictiveEatingPattern = 'yes';
      d.menstrualHistoryREDS.stressFractureHistory = 'yes';
      d.visionSkin.impetigoOrMRSA = 'yes';
      d.visionSkin.herpesGladiatorum = 'yes';
      d.visionSkin.monocularAthlete = 'yes';
      d.visionSkin.protectiveEyewearAvailable = 'no';
      d.musculoskeletalScreening.uncorrectedMajorInjury = 'yes';
      d.musculoskeletalScreening.majorInjuryDetails = 'ACL tear';
    });
    const g = engine.gradePPE(s);
    assert.ok(g && Array.isArray(g.firedRules) && g.firedRules.length > 0);
    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-CV-002',
      'FLAG-CV-003',
      'FLAG-CV-004',
      'FLAG-CV-005',
      'FLAG-NEURO-001',
      'FLAG-NEURO-002',
      'FLAG-NEURO-003',
      'FLAG-REDS-001',
      'FLAG-SKIN-001',
      'FLAG-SKIN-002',
      'FLAG-VIS-001',
      'FLAG-MSK-001',
      'FLAG-EAT-001',
      'FLAG-HX-001',
      'FLAG-HEAT-001',
      'FLAG-HEME-001',
      'FLAG-LOAD-001',
      'FLAG-BMI-001',
      'FLAG-ALG-001'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }
  }

  // Secondary branches: moderate contact + normal/high BMI (>=30), monocular non-high-contact (FLAG-VIS-002),
  // and two RED-S features without low BMI (FLAG-REDS-002).
  {
    const s = clone((d) => {
      d.demographics.bmi = 32.9;
      d.sportPositionDetails.contactLevel = 'moderate';
      d.menstrualHistoryREDS.applicable = true;
      d.menstrualHistoryREDS.amenorrhoeaSixMonths = 'yes';
      d.menstrualHistoryREDS.restrictiveEatingPattern = 'yes';
      d.menstrualHistoryREDS.stressFractureHistory = 'no';
      d.visionSkin.monocularAthlete = 'yes';
    });
    const g = engine.gradePPE(s);
    assert.ok(g);
    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-REDS-002'));
    assert.ok(ids.has('FLAG-VIS-002'));
    assert.ok(ids.has('FLAG-BMI-002'));
  }
};
