'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state: low } = personas.find((p) => p.name === 'low-risk');
  const gradeFn = engine.gradeFallRisk || engine.calculateFallRiskGrade;

  function run(mut) {
    const s = structuredClone(low);
    mut(s);
    const grade = gradeFn(s);
    const flags = engine.detectAdditionalFlags(s);
    return { grade, flags };
  }

  // Critical overrides: recurrent falls with injury, MFS >= 75
  {
    const { grade, flags } = run((s) => {
      s.fallHistory.hasFallenInPastYear = 'yes';
      s.fallHistory.mostRecentFallInjurious = 'no';
      s.fallHistory.recurrentFallsWithInjury = 'yes';
      s.environmental.hipProtectorsUsed = 'no';
    });
    assert.equal(grade.severity, 'critical');
    assert.equal(grade.criticalOverride, true);
    assert.ok(flags.some((f) => f.id === 'FLAG-ENV-001'));
  }
  {
    const { grade } = run((s) => {
      s.mfs.historyOfFalling = 25;
      s.mfs.secondaryDiagnosis = 15;
      s.mfs.ambulatoryAid = 30;
      s.mfs.ivOrHeparinLock = 20;
    });
    assert.equal(grade.mfsScore, 90);
    assert.equal(grade.severity, 'critical');
    assert.ok(grade.criticalReasons.some((r) => r.includes('>= 75')));
  }

  // Severe orthostatic hypotension, polypharmacy (explicit + 4+ meds), uncorrected vision, env hazards, footwear, interventions
  {
    const { flags } = run((s) => {
      s.mobilityGait.orthostaticHypotensionSevere = 'yes';
      s.medicationReview.polypharmacy = 'yes';
      s.visionSensory.visionImpairment = 'yes';
      s.visionSensory.visionCorrected = 'no';
      s.environmental.loosThrowRugs = 'yes';
      s.environmental.clutteredWalkways = 'yes';
      s.environmental.poorLighting = 'yes';
      s.environmental.stairsWithoutHandrails = 'yes';
      s.environmental.bathroomGrabBarsAbsent = 'yes';
      s.environmental.bedHeightProblem = 'yes';
      s.environmental.unsuitableFootwear = 'yes';
      s.previousInterventions.interventionDeclined = 'yes';
      s.previousInterventions.missedReferral = 'yes';
    });
    for (const id of [
      'FLAG-MOB-001',
      'FLAG-MED-002',
      'FLAG-VIS-001',
      'FLAG-ENV-002',
      'FLAG-ENV-003',
      'FLAG-INT-001',
      'FLAG-INT-002'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected ${id}`);
    }
  }
  {
    const { flags } = run((s) => {
      s.medicationReview.polypharmacy = 'no';
      s.medicationReview.medications = ['A', 'B', 'C', 'D'];
    });
    assert.ok(flags.some((f) => f.id === 'FLAG-MED-002' && f.message.includes('4 medications')));
  }

  // Incomplete omissions: hasFallenInPastYear blank, or yes without follow-up answers
  {
    const { grade, flags } = run((s) => {
      s.fallHistory.hasFallenInPastYear = '';
    });
    assert.equal(grade.severity, '');
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
  {
    const { grade, flags } = run((s) => {
      s.fallHistory.hasFallenInPastYear = 'yes';
      s.fallHistory.mostRecentFallInjurious = '';
      s.fallHistory.recurrentFallsWithInjury = '';
    });
    assert.equal(grade.severity, '');
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
};
