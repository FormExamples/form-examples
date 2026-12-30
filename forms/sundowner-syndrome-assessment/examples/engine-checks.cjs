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

  // Severe carer strain, prior delirium, sleep disturbance, concurrent sedative + antipsychotic,
  // anticholinergic burden, recent med change, poor adherence, triggers, and all environmental flags.
  {
    const s = clone((d) => {
      d.cognitiveStatus.priorDeliriumHistory = 'yes';
      d.carerImpact.carerStrainLevel = 'severe';
      d.carerImpact.carerBurnoutSigns = 'yes';
      d.carerImpact.carerSleepDisturbed = 'yes';
      d.sleepWakeCycle.averageHoursOfSleep = 4;
      d.medicationReview.anticholinergicBurden = 'yes';
      d.medicationReview.sedativeUse = 'yes';
      d.medicationReview.antipsychoticUse = 'yes';
      d.medicationReview.recentMedicationChange = 'yes';
      d.medicationReview.medicationAdherence = 'poor';
      d.triggerIdentification.infection = 'yes';
      d.triggerIdentification.pain = 'yes';
      d.triggerIdentification.dehydration = 'yes';
      d.environmentalAssessment.adequateDaylight = 'no';
      d.environmentalAssessment.excessiveNoise = 'yes';
      d.environmentalAssessment.cluttered = 'yes';
      d.environmentalAssessment.mirrorsOrShadows = 'yes';
      d.environmentalAssessment.consistentRoutine = 'no';
      d.environmentalAssessment.unfamiliarEnvironment = 'yes';
    });
    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-DELIRIUM-001',
      'FLAG-CARER-001',
      'FLAG-SLEEP-001',
      'FLAG-MED-001',
      'FLAG-MED-002',
      'FLAG-MED-004',
      'FLAG-MED-005',
      'FLAG-TRIG-001',
      'FLAG-TRIG-002',
      'FLAG-TRIG-003',
      'FLAG-CARER-003',
      'FLAG-ENV-001',
      'FLAG-ENV-002',
      'FLAG-ENV-003',
      'FLAG-ENV-004',
      'FLAG-ENV-005',
      'FLAG-ENV-006'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }
  }

  // Secondary branches: antipsychotic without sedative (FLAG-MED-003) and moderate carer strain without burnout (FLAG-CARER-002).
  {
    const s = clone((d) => {
      d.medicationReview.sedativeUse = 'no';
      d.medicationReview.antipsychoticUse = 'yes';
      d.carerImpact.carerStrainLevel = 'moderate';
      d.carerImpact.carerBurnoutSigns = 'no';
    });
    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-MED-003'));
    assert.ok(ids.has('FLAG-CARER-002'));
  }
};
