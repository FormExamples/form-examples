'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state: low } = personas.find((p) => p.name.startsWith('Low'));

  function run(mut) {
    const s = structuredClone(low);
    mut(s);
    const grade = engine.gradeGenetics(s);
    const flags = engine.detectAdditionalFlags(s);
    return { grade, flags };
  }

  // Paternal-only male breast cancer + all uncovered ancestry/modifier/counselling flags
  {
    const { grade, flags } = run((s) => {
      s.familyPedigree.maternalGrandmother.affectedWithCancer = 'no';
      s.familyPedigree.maternalGrandmother.cancers = [];
      s.familyPedigree.maternalAuntsUncles = [];
      s.familyPedigree.maternalCousins = [];
      s.familyPedigree.father.sex = 'male';
      s.familyPedigree.father.affectedWithCancer = 'yes';
      s.familyPedigree.father.cancers = [{ type: 'breast', ageAtDiagnosis: 58 }];
      s.consanguinityAncestry.sephardicJewish = 'yes';
      s.consanguinityAncestry.foundingPopulation = 'yes';
      s.consanguinityAncestry.foundingPopulationDetails = 'French Canadian';
      s.consanguinityAncestry.consanguinity = 'yes';
      s.targetedRiskScoring.tyrerCuzick.atypicalHyperplasia = 'yes';
      s.priorGeneticTesting.familialVariantKnown = 'yes';
      s.patientUnderstandingConcerns.confidentialityConcerns = 'yes';
      s.patientUnderstandingConcerns.consentToTesting = 'no';
    });
    assert.equal(grade.riskLevel, 'moderate');
    for (const id of [
      'FLAG-LINE-002',
      'FLAG-ANC-002',
      'FLAG-ANC-003',
      'FLAG-CONS-001',
      'FLAG-TC-MOD-001',
      'FLAG-FAM-VAR-001',
      'FLAG-PSYCH-002',
      'FLAG-CONSENT-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected ${id}`);
    }
  }

  // Conditional omissions: personalCancerHistory = 'yes' without cancer entries, relative affected without cancer details
  {
    const { grade, flags } = run((s) => {
      s.personalMedicalHistory.personalCancerHistory = 'yes';
      s.personalMedicalHistory.cancers = [];
    });
    assert.equal(grade.riskLevel, '');
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
  {
    const { grade, flags } = run((s) => {
      s.familyPedigree.mother.affectedWithCancer = 'yes';
      s.familyPedigree.mother.cancers = [];
    });
    assert.equal(grade.riskLevel, '');
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
};
