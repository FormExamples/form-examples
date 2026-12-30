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

  // Raised IOP (25 mmHg -> FLAG-IOP-001), fundus+vitreous abnormal (FLAG-RETINA-001),
  // proliferative diabetic retinopathy (SC-002 + FLAG-DR-001), abnormal optic disc (FLAG-DISC-001),
  // abnormal visual field (FLAG-VF-001 + unansweredVisionItems VF branch),
  // anaphylaxis ophthalmic drug allergy (FLAG-ALLERGY-ANAPH-0 + FLAG-ALLERGY-001),
  // previous eye surgery, thyroid eye disease, falls risk, colour vision defect, anterior chamber abnormal.
  {
    const s = clone((d) => {
      d.anteriorSegment.iopRight = 25;
      d.anteriorSegment.anteriorChamberNormal = 'no';
      d.posteriorSegment.fundusNormal = 'no';
      d.posteriorSegment.vitreousNormal = 'no';
      d.posteriorSegment.opticDiscNormal = 'no';
      d.visualFieldPupils.visualFieldTestPerformed = 'yes';
      d.visualFieldPupils.visualFieldResultRight = 'abnormal';
      d.visualFieldPupils.visualFieldResultLeft = 'normal';
      d.visualFieldPupils.colourVisionNormal = 'no';
      d.systemicConditions.diabetes = 'yes';
      d.systemicConditions.diabeticRetinopathy = 'yes';
      d.systemicConditions.diabeticRetinopathyStage = 'proliferative';
      d.systemicConditions.thyroidEyeDisease = 'yes';
      d.currentMedications.ophthalmicDrugAllergies = [
        { allergen: 'Tropicamide', severity: 'anaphylaxis' }
      ];
      d.ocularHistory.previousEyeSurgery = 'yes';
      d.functionalImpact.fallsRisk = 'yes';
    });
    const g = engine.calculateVisualAcuityGrade(s);
    assert.ok(g.firedRules.some((r) => r.id === 'SC-002'));
    const flags = engine.detectAdditionalFlags(s);
    for (const id of [
      'FLAG-IOP-001',
      'FLAG-RETINA-001',
      'FLAG-DR-001',
      'FLAG-DISC-001',
      'FLAG-VF-001',
      'FLAG-ALLERGY-ANAPH-0',
      'FLAG-ALLERGY-001',
      'FLAG-SURGERY-001',
      'FLAG-TED-001',
      'FLAG-FALLS-001',
      'FLAG-COLOUR-001',
      'FLAG-AC-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected ${id}`);
    }
  }

  // Diabetic maculopathy -> SC-003 + FLAG-DR-002.
  {
    const s = clone((d) => {
      d.systemicConditions.diabetes = 'yes';
      d.systemicConditions.diabeticRetinopathy = 'yes';
      d.systemicConditions.diabeticRetinopathyStage = 'maculopathy';
    });
    const g = engine.calculateVisualAcuityGrade(s);
    assert.ok(g.firedRules.some((r) => r.id === 'SC-003'));
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-DR-002'));
  }

  // Background diabetic retinopathy -> SC-001 + FLAG-DR-003.
  {
    const s = clone((d) => {
      d.systemicConditions.diabetes = 'yes';
      d.systemicConditions.diabeticRetinopathy = 'yes';
      d.systemicConditions.diabeticRetinopathyStage = 'background';
    });
    const g = engine.calculateVisualAcuityGrade(s);
    assert.ok(g.firedRules.some((r) => r.id === 'SC-001'));
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-DR-003'));
  }
};
