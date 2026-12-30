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

  // Exercise all clinical/safety flags (cardiovascular, substance, depression, seizure, tic, onset-001, comorbidities, thyroid, head injury, allergy anaphylaxis, previous diagnosis).
  {
    const s = clone((d) => {
      d.medicalHistory.cardiovascularIssues = 'yes';
      d.medicalHistory.seizureHistory = 'yes';
      d.medicalHistory.ticDisorder = 'yes';
      d.medicalHistory.thyroidDisease = 'yes';
      d.medicalHistory.headInjuries = 'yes';
      d.comorbidConditions.substanceUse = 'yes';
      d.comorbidConditions.depression = 'yes';
      d.comorbidConditions.anxiety = 'yes';
      d.comorbidConditions.sleepDisorders = 'yes';
      d.comorbidConditions.autismSpectrum = 'yes';
      d.comorbidConditions.learningDisabilities = 'yes';
      d.childhoodHistory.childhoodSymptoms = 'yes';
      d.childhoodHistory.onsetBeforeAge12 = 'no';
      d.allergies = [{ allergen: 'Penicillin', severity: 'anaphylaxis' }];
      d.socialSupport.previousDiagnosis = 'yes';
    });
    const flags = engine.detectAdditionalFlags(s);
    for (const id of [
      'FLAG-CV-001',
      'FLAG-SUBST-001',
      'FLAG-DEPR-001',
      'FLAG-SEIZ-001',
      'FLAG-TIC-001',
      'FLAG-ONSET-001',
      'FLAG-ANX-001',
      'FLAG-SLEEP-001',
      'FLAG-ASD-001',
      'FLAG-LD-001',
      'FLAG-THYROID-001',
      'FLAG-HEAD-001',
      'FLAG-ALLERGY-ANAPH-0',
      'FLAG-ALLERGY-001',
      'FLAG-PREVDX-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // No childhood symptoms -> FLAG-ONSET-002.
  {
    const s = clone((d) => {
      d.childhoodHistory.childhoodSymptoms = 'no';
    });
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-ONSET-002'));
  }
};
