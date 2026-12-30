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

  // Severe symptoms + low performance status (<= 30) without DNACPR + overwhelmed carer
  // + no ACP documents + partial symptom control + no anticipatory meds + missing MDT + faith without spiritual support.
  {
    const s = clone((d) => {
      d.esasrSymptoms.pain = 8;
      d.esasrSymptoms.shortnessOfBreath = 7;
      d.esasrSymptoms.depression = 8;
      d.esasrSymptoms.anxiety = 7;
      d.esasrSymptoms.wellbeing = 8;
      d.performanceStatus.ppsScore = 30;
      d.performanceStatus.akpsScore = 30;
      d.goalsOfCareACP.dnacprDocumented = 'no';
      d.goalsOfCareACP.respectFormCompleted = 'no';
      d.goalsOfCareACP.adrtCompleted = 'no';
      d.goalsOfCareACP.lpaHealthAndWelfare = 'no';
      d.carerFamilySupport.carerStrainLevel = 'overwhelmed';
      d.medicationsSymptomControl.symptomControlOverall = 'partial';
      d.medicationsSymptomControl.anticipatoryMedsPrescribed = 'no';
      d.multidisciplinaryPlan.specialistPalliativeCareInvolved = 'no';
      d.multidisciplinaryPlan.communityNursingInvolved = 'no';
      d.psychosocialSpiritualConcerns.faithOrBelief = 'Church of England';
      d.psychosocialSpiritualConcerns.spiritualSupportRequested = 'no';
    });

    const g = engine.gradeESAS(s);
    assert.ok(g.firedRules.some((r) => r.id === 'PALL-ANC-003'));
    const flags = engine.detectAdditionalFlags(s);
    for (const id of [
      'FLAG-PALL-PAIN',
      'FLAG-PALL-DYSPNOEA',
      'FLAG-PALL-PSYCH',
      'FLAG-PALL-WELLBEING',
      'FLAG-PALL-DNACPR',
      'FLAG-PALL-CARER-OVERWHELM',
      'FLAG-PALL-ACP',
      'FLAG-PALL-MEDS-PARTIAL',
      'FLAG-PALL-ANTICIPATORY',
      'FLAG-PALL-MDT-SPC',
      'FLAG-PALL-MDT-COMM-NURSING',
      'FLAG-PALL-SPIRITUAL'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }

    if (typeof engine.calculatePalliativeGrade === 'function') {
      const full = engine.calculatePalliativeGrade(s);
      assert.equal(typeof full.timestamp, 'string');
      assert.ok(full.additionalFlags.length > 0);
    }
  }

  // High (not overwhelmed) carer strain + null performance status scores (lowestPerformanceStatus -> Infinity).
  {
    const s = clone((d) => {
      d.performanceStatus.ppsScore = null;
      d.performanceStatus.akpsScore = null;
      d.carerFamilySupport.carerStrainLevel = 'high';
    });
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-PALL-CARER-HIGH'));
  }
};
