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

  // Exercise additional safety flags: previous anesthesia problems, high-risk serious risks,
  // missing patient-rights acknowledgements, documented concerns, and general anesthesia without admission.
  {
    const s = clone((d) => {
      d.anesthesiaInformation.previousAnesthesiaProblems = 'yes';
      d.anesthesiaInformation.previousAnesthesiaDetails = 'Difficult airway';
      d.anesthesiaInformation.anesthesiaType = 'general';
      d.procedureDetails.admissionRequired = 'no';
      d.risksBenefits.seriousRisks = 'Risk of death or permanent paralysis';
      d.patientRights.rightToWithdraw = 'no';
      d.questionsUnderstanding.additionalConcerns = 'Concerned about postoperative nausea';
    });
    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-ANESTH-001',
      'FLAG-HIGHRISK-001',
      'FLAG-RIGHTS-001',
      'FLAG-CONCERNS-001',
      'FLAG-ADMISSION-001'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }

    if (typeof engine.gradeConsent === 'function') {
      const full = engine.gradeConsent(s);
      assert.equal(full.additionalFlags.length, flags.length);
      assert.ok(typeof full.completenessPercent === 'number');
    }
  }
};
