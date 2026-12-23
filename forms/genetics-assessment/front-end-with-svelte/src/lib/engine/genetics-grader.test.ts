import { describe, it, expect } from 'vitest';
import { createDefaultAssessment, emptyRelative } from '#lib/engine/factory.js';
import {
  gradeGenetics,
  calculateManchesterScore,
  countBethesdaMet,
  buildContext
} from './genetics-grader';
import { detectAdditionalFlags } from './flagged-issues';
import { MANCHESTER_COUNTS } from './rules';

/** Every needed answer given, with no risk factor. */
function lowRisk() {
  const d = createDefaultAssessment();
  d.personalMedicalHistory.personalCancerHistory = 'no';
  d.personalMedicalHistory.multiplePrimaryCancers = 'no';
  const f = d.familyPedigree;
  for (const r of [
    f.maternalGrandmother,
    f.maternalGrandfather,
    f.paternalGrandmother,
    f.paternalGrandfather,
    f.mother,
    f.father
  ]) {
    r.affectedWithCancer = 'no';
  }
  d.consanguinityAncestry.ashkenaziJewish = 'no';
  const m = d.targetedRiskScoring.manchester;
  for (const [field] of MANCHESTER_COUNTS) m[field] = 0;
  d.targetedRiskScoring.bethesda = {
    crcUnder50: 'no',
    synchronousMetachronous: 'no',
    msiHistology: 'no',
    firstDegreeLynchTumour: 'no',
    multipleRelativesLynch: 'no'
  };
  return d;
}

describe('calculateManchesterScore', () => {
  it('is zero for a blank assessment', () => {
    expect(calculateManchesterScore(createDefaultAssessment())).toBe(0);
  });

  it('weights an ovarian <60 in a relative as 13 points (BRCA1 8 + BRCA2 5)', () => {
    const d = createDefaultAssessment();
    d.targetedRiskScoring.manchester.relativeOvarianUnder60 = 1;
    expect(calculateManchesterScore(d)).toBe(13);
  });

  it('sums proband and relative contributions', () => {
    const d = createDefaultAssessment();
    // female breast <30 (11) + male breast (10) + ovarian <60 relative (13) = 34
    d.targetedRiskScoring.manchester.probandFemaleBreastUnder30 = 1;
    d.targetedRiskScoring.manchester.probandMaleBreast = 1;
    d.targetedRiskScoring.manchester.relativeOvarianUnder60 = 1;
    expect(calculateManchesterScore(d)).toBe(34);
  });
});

describe('countBethesdaMet', () => {
  it('counts only the criteria answered yes', () => {
    const d = createDefaultAssessment();
    d.targetedRiskScoring.bethesda.crcUnder50 = 'yes';
    d.targetedRiskScoring.bethesda.msiHistology = 'yes';
    expect(countBethesdaMet(d)).toBe(2);
  });
});

describe('gradeGenetics', () => {
  it('grades low only when every needed answer is given', () => {
    const d = lowRisk();
    expect(gradeGenetics(d).riskLevel).toBe('low');
    expect(gradeGenetics(d).manchesterScore).toBe(0);
    d.targetedRiskScoring.manchester.relativeOvarianUnder60 = null;
    d.familyPedigree.father.affectedWithCancer = '';
    const r = gradeGenetics(d);
    expect(r.riskLevel).toBe('');
    expect(r.manchesterScore).toBeNull();
    expect(r.manchesterMinimum).toBe(0);
    expect(detectAdditionalFlags(d).map((f) => f.message)).toContain(
      'Assessment incomplete - not answered: whether the father has had cancer, count of relatives with ovarian cancer under 60'
    );
  });

  it('does not read "Female breast" as male breast cancer', () => {
    const d = createDefaultAssessment();
    d.familyPedigree.mother.cancers = [{ type: 'Female breast cancer', ageAtDiagnosis: 52 }];
    expect(buildContext(d).hasMaleBreast).toBe(false);
    d.familyPedigree.mother.cancers = [];
    d.probandDemographics.sex = 'male';
    d.personalMedicalHistory.cancers = [
      { type: 'Breast', ageAtDiagnosis: 61, bilateral: 'no', treatment: '' }
    ];
    expect(buildContext(d).hasMaleBreast).toBe(true);
  });

  it('withholds the risk level of a blank assessment', () => {
    const r = gradeGenetics(createDefaultAssessment());
    expect(r.riskLevel).toBe('');
    expect(r.firedRules).toHaveLength(0);
    expect(r.manchesterScore).toBeNull();
    expect(r.bethesdaMet).toBeNull();
  });

  it('grades Manchester >= 30 as high risk', () => {
    const d = createDefaultAssessment();
    // 3 ovarian <60 relatives = 39 points
    d.targetedRiskScoring.manchester.relativeOvarianUnder60 = 3;
    const r = gradeGenetics(d);
    expect(r.manchesterMinimum).toBe(39);
    expect(r.riskLevel).toBe('high');
    expect(r.firedRules.some((x) => x.id === 'GEN-MAN-003')).toBe(true);
  });

  it('fires a moderate rule for one Bethesda criterion met', () => {
    const d = createDefaultAssessment();
    d.targetedRiskScoring.bethesda.crcUnder50 = 'yes';
    const r = gradeGenetics(d);
    expect(r.bethesdaMinimum).toBe(1);
    expect(r.firedRules.some((x) => x.id === 'GEN-BET-001')).toBe(true);
    expect(r.riskLevel).toBe('moderate');
  });

  it('escalates two Bethesda criteria to high risk', () => {
    const d = createDefaultAssessment();
    d.targetedRiskScoring.bethesda.crcUnder50 = 'yes';
    d.targetedRiskScoring.bethesda.synchronousMetachronous = 'yes';
    const r = gradeGenetics(d);
    expect(r.riskLevel).toBe('high');
    expect(r.firedRules.some((x) => x.id === 'GEN-BET-002')).toBe(true);
  });

  it('treats PREMM5 >= 5% as high risk', () => {
    const d = createDefaultAssessment();
    d.targetedRiskScoring.premm5.externalPREMM5Percent = 7.5;
    const r = gradeGenetics(d);
    expect(r.premm5Score).toBe(7.5);
    expect(r.riskLevel).toBe('high');
  });

  it('counts affected first-degree relatives', () => {
    const d = createDefaultAssessment();
    d.familyPedigree.mother.affectedWithCancer = 'yes';
    d.familyPedigree.mother.cancers = [{ type: 'Breast', ageAtDiagnosis: 45 }];
    d.familyPedigree.father.affectedWithCancer = 'yes';
    d.familyPedigree.father.cancers = [{ type: 'Colorectal', ageAtDiagnosis: 60 }];
    const ctx = buildContext(d);
    expect(ctx.affectedFirstDegree).toBe(2);
    const r = gradeGenetics(d);
    expect(r.firedRules.some((x) => x.id === 'GEN-FAM-002')).toBe(true);
  });

  it('flags a bilateral breast cancer in the proband as high risk', () => {
    const d = createDefaultAssessment();
    d.personalMedicalHistory.cancers = [
      { type: 'Breast', ageAtDiagnosis: 42, bilateral: 'yes', treatment: '' }
    ];
    const r = gradeGenetics(d);
    expect(r.firedRules.some((x) => x.id === 'GEN-TUM-004')).toBe(true);
    expect(r.riskLevel).toBe('high');
  });

  it('detects an early-onset cluster across relatives', () => {
    const d = createDefaultAssessment();
    const sib = emptyRelative({ relation: 'Sibling', side: 'self', generation: 3 });
    sib.cancers = [{ type: 'Breast', ageAtDiagnosis: 40 }];
    const sib2 = emptyRelative({ relation: 'Sibling', side: 'self', generation: 3 });
    sib2.cancers = [{ type: 'Colorectal', ageAtDiagnosis: 48 }];
    d.familyPedigree.siblings = [sib, sib2];
    const ctx = buildContext(d);
    expect(ctx.earlyOnsetUnder50).toBe(2);
    expect(gradeGenetics(d).firedRules.some((x) => x.id === 'GEN-FAM-003')).toBe(true);
  });
});

describe('detectAdditionalFlags', () => {
  it('raises a BRCA testing flag when Manchester >= 15', () => {
    const d = createDefaultAssessment();
    d.targetedRiskScoring.manchester.relativeOvarianUnder60 = 2; // 26
    const flags = detectAdditionalFlags(d);
    expect(flags.some((f) => f.id === 'FLAG-BRCA-001')).toBe(true);
  });

  it('always recommends pre-test counselling when none recorded', () => {
    const flags = detectAdditionalFlags(createDefaultAssessment());
    expect(flags.some((f) => f.id === 'FLAG-COUN-001')).toBe(true);
  });

  it('sorts flags high then medium then low', () => {
    const d = createDefaultAssessment();
    d.targetedRiskScoring.manchester.relativeOvarianUnder60 = 2; // high BRCA flag
    d.consanguinityAncestry.ashkenaziJewish = 'yes'; // medium
    d.patientUnderstandingConcerns.reproductiveImplications = 'yes'; // low
    const flags = detectAdditionalFlags(d);
    const order = { high: 0, medium: 1, low: 2 };
    for (let i = 1; i < flags.length; i++) {
      expect(order[flags[i].priority]).toBeGreaterThanOrEqual(order[flags[i - 1].priority]);
    }
  });
});
