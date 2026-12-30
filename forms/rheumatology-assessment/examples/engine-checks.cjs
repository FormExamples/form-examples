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

  // Missing required DAS28 component returns null score/activity while still evaluating rules.
  {
    const s = clone((d) => {
      d.jointAssessment.tenderJointCount28 = null;
    });
    const g = engine.calculateDAS28(s);
    assert.equal(g.das28Score, null);
    assert.equal(g.diseaseActivity, null);
  }

  // Exercise uncovered DAS28 rules (long duration >10y, HAQ-DI >1.5 & >2.0, morning stiffness >60, Hb <120)
  // and all uncovered additional flags in detectAdditionalFlags.
  {
    const s = clone((d) => {
      d.diseaseHistory.primaryDiagnosis = 'rheumatoid-arthritis';
      d.diseaseHistory.diseaseDurationYears = 12;
      d.chiefComplaint.morningStiffnessDurationMinutes = 90;
      d.functionalAssessment.haqDiScore = 2.6;
      d.laboratoryResults.haemoglobin = 105;
      d.laboratoryResults.egfr = 45;
      d.laboratoryResults.alt = 65;
      d.comorbiditiesSocial.recentInfections = 'yes';
      d.comorbiditiesSocial.osteoporosis = 'yes';
      d.comorbiditiesSocial.vaccinationStatusUpToDate = 'no';
      d.comorbiditiesSocial.tuberculosisScreening = 'no';
      d.currentMedications.biologics = [{ name: 'Adalimumab', dose: '40mg' }];
      d.currentMedications.dmards = [{ name: 'Methotrexate', dose: '15mg' }];
      d.currentMedications.steroids = [{ name: 'Prednisolone', dose: '10mg' }];
      d.extraArticularFeatures.interstitialLungDisease = 'yes';
      d.extraArticularFeatures.ildDetails = 'Mild fibrosis';
      d.extraArticularFeatures.uveitis = 'yes';
      d.extraArticularFeatures.uveitisDetails = 'Anterior';
      d.extraArticularFeatures.cardiovascularInvolvement = 'yes';
      d.extraArticularFeatures.cardiovascularDetails = 'Pericarditis';
      d.allergies.drugAllergies = [
        { allergen: 'Penicillin', reaction: 'Anaphylaxis', severity: 'anaphylaxis' }
      ];
      d.allergies.latexAllergy = 'yes';
    });
    const g = engine.calculateDAS28(s);
    assert.ok(g.firedRules.some((r) => r.id === 'R-DUR-001' || r.description.includes('10')));
    assert.ok(g.firedRules.length >= 5);

    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const expectedId of [
      'FLAG-CSPINE-001',
      'FLAG-INFECT-001',
      'FLAG-ILD-001',
      'FLAG-UVEITIS-001',
      'FLAG-CV-001',
      'FLAG-ALLERGY-ANAPH-0',
      'FLAG-ALLERGY-001',
      'FLAG-LATEX-001',
      'FLAG-RENAL-001',
      'FLAG-LIVER-001',
      'FLAG-OSTEO-001',
      'FLAG-VACC-001',
      'FLAG-TB-001',
      'FLAG-DISAB-001'
    ]) {
      assert.ok(ids.has(expectedId), `expected flag ${expectedId}`);
    }
  }

  // Recent infection on DMARDs only (exercises the non-biologic ternary branch).
  {
    const s = clone((d) => {
      d.comorbiditiesSocial.recentInfections = 'yes';
      d.currentMedications.biologics = [];
      d.currentMedications.dmards = [{ name: 'Methotrexate', dose: '15mg' }];
    });
    const flags = engine.detectAdditionalFlags(s);
    const inf = flags.find((f) => f.id === 'FLAG-INFECT-001');
    assert.ok(inf && inf.message.includes('DMARDs'));
  }
};
