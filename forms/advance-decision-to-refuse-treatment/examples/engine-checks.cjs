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

  // VR-002: mechanical ventilation refused without evenIfLifeAtRisk statement -> invalid.
  {
    const s = clone((d) => {
      d.treatmentsRefusedLifeSustaining.mechanicalVentilation.refused = 'yes';
      d.treatmentsRefusedLifeSustaining.mechanicalVentilation.evenIfLifeAtRisk = 'no';
    });
    const g = engine.calculateValidity(s);
    assert.equal(g.validityStatus, 'invalid');
    assert.ok(g.firedRules.some((r) => r.id === 'VR-002'));
  }

  // Draft heuristic: empty legal name, DOB, and patient signature -> draft.
  {
    const s = clone((d) => {
      d.personalInformation.fullLegalName = '';
      d.personalInformation.dateOfBirth = '';
      d.personalInformation.gpName = '';
      d.personalInformation.nhsNumber = '';
      d.legalSignatures.patientSignature = '';
      d.legalSignatures.witnessSignature = 'yes';
      d.legalSignatures.witnessAddress = '';
      d.capacityDeclaration.confirmsCapacity = 'no';
      d.capacityDeclaration.professionalCapacityAssessment = 'no';
      d.capacityDeclaration.noUndueInfluence = 'no';
      d.lastingPowerOfAttorney.hasLPA = 'yes';
      d.lastingPowerOfAttorney.relationshipBetweenADRTAndLPA = '';
      d.healthcareProfessionalReview.reviewDate = '';
      d.healthcareProfessionalReview.anyConcerns = 'yes';
      d.healthcareProfessionalReview.concernsDetails = '';
      d.exceptionsConditions.hasExceptions = '';
    });
    const g = engine.calculateValidity(s);
    assert.equal(g.validityStatus, 'draft');
    const flags = engine.detectAdditionalFlags(s);
    for (const id of [
      'FLAG-SIG-001',
      'FLAG-CAP-001',
      'FLAG-CAP-002',
      'FLAG-LPA-001',
      'FLAG-REV-001',
      'FLAG-REV-002',
      'FLAG-WIT-001',
      'FLAG-CAP-003',
      'FLAG-EXC-001',
      'FLAG-GP-001',
      'FLAG-NHS-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }
};
