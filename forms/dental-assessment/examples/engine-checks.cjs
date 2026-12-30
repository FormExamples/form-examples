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

  // Exercise medication, medical history, and DMFT out-of-range flags.
  {
    const s = clone((d) => {
      d.currentMedications.anticoagulantUse = 'yes';
      d.currentMedications.anticoagulantType = 'Apixaban';
      d.currentMedications.allergyToAnaesthetics = 'yes';
      d.currentMedications.anaestheticAllergyDetails = 'Lidocaine rash';
      d.currentMedications.immunosuppressantUse = 'yes';
      d.currentMedications.immunosuppressantName = 'Methotrexate';
      d.medicalHistory.bisphosphonateUse = 'yes';
      d.medicalHistory.bleedingDisorder = 'yes';
      d.medicalHistory.bleedingDetails = 'Von Willebrand disease';
      d.medicalHistory.radiationTherapyHeadNeck = 'yes';
      d.medicalHistory.immunosuppression = 'yes';
      d.dmftAssessment.decayedTeeth = 12;
      d.dmftAssessment.missingTeeth = 10;
      d.dmftAssessment.filledTeeth = 10;
    });
    const g = engine.calculateDMFT(s);
    assert.equal(g.enteredTotal, 32);
    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-ANTICOAG-001',
      'FLAG-BISPHOS-001',
      'FLAG-BLEEDING-001',
      'FLAG-ANAES-ALLERGY-001',
      'FLAG-RADIATION-001',
      'FLAG-IMMUNO-001',
      'FLAG-IMMUNOMED-001',
      'FLAG-DMFT-RANGE-001'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }
  }
};
