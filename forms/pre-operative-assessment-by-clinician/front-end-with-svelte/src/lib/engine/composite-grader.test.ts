import { describe, it, expect } from 'vitest';
import { calculateASA } from './composite-grader.js';
import { createEmptyAssessment } from './factory.js';
import { ASA_RULES } from './asa-rules.js';

/** A fit adult with every scored item answered. */
function healthyAdult() {
  const data = createEmptyAssessment();
  Object.assign(data.patient, { weightKg: 70, heightCm: 175 });
  Object.assign(data.vitals, { systolicBp: 118, diastolicBp: 76, spo2Percent: 99 });
  data.vitals.onRoomAir = 'yes';
  data.surgery.surgicalSeverity = 'minor';
  data.airway.mallampatiClass = 'I';
  for (const key of [
    'stopbangSnoring',
    'stopbangTired',
    'stopbangObservedApnoea',
    'stopbangPressure',
    'stopbangBmiGt35',
    'stopbangAgeGt50',
    'stopbangNeckGt40',
    'stopbangMale'
  ] as const) {
    data.airway[key] = 'no';
  }
  for (const key of [
    'historyIhd',
    'historyChf',
    'historyStrokeTia',
    'recentMiWithin3Months',
    'pacemakerOrIcd',
    'severeValveDysfunction',
    'activeAngina'
  ] as const) {
    data.cardiovascular[key] = 'no';
  }
  data.neurological.recentStrokeTia = 'no';
  Object.assign(data.respiratory, { asthma: 'none', copd: 'none', smokingStatus: 'never' });
  data.endocrine.diabetesType = 'none';
  Object.assign(data.renalHepatic, {
    creatinineUmolL: 78,
    dialysisStatus: 'none',
    chronicLiverDisease: 'none'
  });
  data.functionalCapacity.clinicalFrailtyScale = 1;
  return data;
}

describe('calculateASA', () => {
  it('returns ASA I and low risk for a healthy adult', () => {
    const data = healthyAdult();
    const r = calculateASA(data);
    expect(r.computedAsaGrade).toBe('I');
    expect(r.compositeRisk).toBe('low');
    expect(r.rcriScore).toBe(0);
    expect(r.stopbangScore).toBe(0);
    expect(r.additionalFlags).toHaveLength(0);
  });

  it('fires ASA III for poorly controlled diabetes (HbA1c > 53)', () => {
    const data = createEmptyAssessment();
    data.endocrine.hba1cMmolMol = 70;
    const r = calculateASA(data);
    expect(r.computedAsaGrade).toBe('III');
    expect(r.firedRules.some((f) => f.ruleId === 'R-ASA-III-02')).toBe(true);
  });

  it('fires ASA IV for recent MI within 3 months', () => {
    const data = createEmptyAssessment();
    data.cardiovascular.recentMiWithin3Months = 'yes';
    const r = calculateASA(data);
    expect(r.computedAsaGrade).toBe('IV');
  });

  it('takes the max grade when multiple rules fire', () => {
    const data = createEmptyAssessment();
    data.endocrine.diabetesControl = 'well-controlled';
    data.cardiovascular.recentMiWithin3Months = 'yes';
    const r = calculateASA(data);
    expect(r.computedAsaGrade).toBe('IV');
  });

  it('fires difficult-airway flag at Mallampati III', () => {
    const data = createEmptyAssessment();
    data.airway.mallampatiClass = 'III';
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'difficult-airway')).toBe(true);
    expect(r.compositeRisk).toBe('high');
  });

  it('fires severe-cardiac flag at EF < 40%', () => {
    const data = createEmptyAssessment();
    data.cardiovascular.echoEfPercent = 35;
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'severe-cardiac')).toBe(true);
  });

  it('fires severe-cardiac flag at EF < 30% and ASA IV', () => {
    const data = createEmptyAssessment();
    data.cardiovascular.echoEfPercent = 25;
    const r = calculateASA(data);
    expect(r.computedAsaGrade).toBe('IV');
    expect(r.additionalFlags.some((f) => f.category === 'severe-cardiac')).toBe(true);
  });

  it('fires coagulopathy flag for INR > 1.5 off anticoagulants', () => {
    const data = createEmptyAssessment();
    data.haematology.inr = 2.1;
    data.haematology.onAnticoagulant = 'no';
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'coagulopathy')).toBe(true);
  });

  it('fires severe-respiratory flag at SpO2 < 92 on room air', () => {
    const data = createEmptyAssessment();
    data.vitals.spo2Percent = 88;
    data.vitals.onRoomAir = 'yes';
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'severe-respiratory')).toBe(true);
  });

  it('fires severe-frailty flag at CFS 8', () => {
    const data = createEmptyAssessment();
    data.functionalCapacity.clinicalFrailtyScale = 8;
    const r = calculateASA(data);
    expect(r.computedAsaGrade).toBe('IV');
    expect(r.additionalFlags.some((f) => f.category === 'severe-frailty')).toBe(true);
  });

  it('fires recent-covid-19 flag within 7 weeks', () => {
    const data = createEmptyAssessment();
    data.respiratory.covidHistory = 'recent';
    data.respiratory.daysSinceCovid = 20;
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'recent-covid-19')).toBe(true);
  });

  it('scores RCRI correctly for insulin DM + high-risk surgery + IHD', () => {
    const data = createEmptyAssessment();
    data.endocrine.diabetesOnInsulin = 'yes';
    data.surgery.surgicalSeverity = 'major';
    data.cardiovascular.historyIhd = 'yes';
    const r = calculateASA(data);
    expect(r.rcriScore).toBe(3);
    expect(r.compositeRisk).toBe('high');
  });

  it('scores STOP-BANG = 5 when five components are yes', () => {
    const data = createEmptyAssessment();
    data.airway.stopbangSnoring = 'yes';
    data.airway.stopbangTired = 'yes';
    data.airway.stopbangObservedApnoea = 'yes';
    data.airway.stopbangPressure = 'yes';
    data.airway.stopbangBmiGt35 = 'yes';
    const r = calculateASA(data);
    expect(r.stopbangScore).toBe(5);
  });

  it('emergency surgery sets the E suffix', () => {
    const data = createEmptyAssessment();
    data.surgery.urgency = 'emergency';
    const r = calculateASA(data);
    expect(r.asaEmergencySuffix).toBe('E');
  });

  it('clinician final override is carried through', () => {
    const data = healthyAdult();
    data.summary.finalAsaGrade = 'II';
    data.summary.overrideReason = 'Compensated mild CKD';
    const r = calculateASA(data);
    expect(r.computedAsaGrade).toBe('I');
    expect(r.finalAsaGrade).toBe('II');
    expect(r.overrideReason).toBe('Compensated mild CKD');
  });

  it('has unique rule IDs across the ASA catalogue', () => {
    const ids = ASA_RULES.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('scores Fried Phenotype 0 as robust when all five criteria are no', () => {
    const data = createEmptyAssessment();
    data.functionalCapacity.friedWeakness = 'no';
    data.functionalCapacity.friedSlowness = 'no';
    data.functionalCapacity.friedLowPhysicalActivity = 'no';
    data.functionalCapacity.friedExhaustion = 'no';
    data.functionalCapacity.friedUnintentionalWeightLoss = 'no';
    const r = calculateASA(data);
    expect(r.friedPhenotypeScore).toBe(0);
    expect(r.friedFrailtyCategory).toBe('robust');
  });

  it('scores Fried Phenotype 2 as pre-frail', () => {
    const data = createEmptyAssessment();
    data.functionalCapacity.friedWeakness = 'yes';
    data.functionalCapacity.friedSlowness = 'yes';
    data.functionalCapacity.friedLowPhysicalActivity = 'no';
    data.functionalCapacity.friedExhaustion = 'no';
    data.functionalCapacity.friedUnintentionalWeightLoss = 'no';
    const r = calculateASA(data);
    expect(r.friedPhenotypeScore).toBe(2);
    expect(r.friedFrailtyCategory).toBe('pre-frail');
    expect(r.compositeRisk).toBe('moderate');
  });

  it('scores Fried Phenotype 3+ as frail and raises high risk', () => {
    const data = createEmptyAssessment();
    data.functionalCapacity.friedWeakness = 'yes';
    data.functionalCapacity.friedSlowness = 'yes';
    data.functionalCapacity.friedLowPhysicalActivity = 'yes';
    data.functionalCapacity.friedExhaustion = 'no';
    data.functionalCapacity.friedUnintentionalWeightLoss = 'no';
    const r = calculateASA(data);
    expect(r.friedPhenotypeScore).toBe(3);
    expect(r.friedFrailtyCategory).toBe('frail');
    expect(r.compositeRisk).toBe('high');
  });

  it('leaves Fried Phenotype unscored when no criterion is answered', () => {
    const data = createEmptyAssessment();
    const r = calculateASA(data);
    expect(r.friedPhenotypeScore).toBeNull();
    expect(r.friedFrailtyCategory).toBe('');
  });

  it('fires glp1-aspiration-risk when a GLP-1 agonist was not held and GI symptoms are present', () => {
    const data = createEmptyAssessment();
    data.glp1Management.onGlp1ReceptorAgonist = 'yes';
    data.glp1Management.glp1GiSymptoms = 'yes';
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'glp1-aspiration-risk')).toBe(true);
  });

  it('fires glp1-aspiration-risk when not held and extended clear fluids not confirmed', () => {
    const data = createEmptyAssessment();
    data.glp1Management.onGlp1ReceptorAgonist = 'yes';
    data.glp1Management.glp1HeldPerGuideline = 'no';
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'glp1-aspiration-risk')).toBe(true);
  });

  it('does not fire glp1-aspiration-risk when held per guideline and asymptomatic', () => {
    const data = createEmptyAssessment();
    data.glp1Management.onGlp1ReceptorAgonist = 'yes';
    data.glp1Management.glp1HeldPerGuideline = 'yes';
    data.glp1Management.glp1GiSymptoms = 'no';
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'glp1-aspiration-risk')).toBe(false);
  });

  it('fires cognitive-assessment-indicated at CFS >= 5 without a Mini-Cog', () => {
    const data = createEmptyAssessment();
    data.functionalCapacity.clinicalFrailtyScale = 6;
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'cognitive-assessment-indicated')).toBe(
      true
    );
  });

  it('does not fire cognitive-assessment-indicated once Mini-Cog is performed', () => {
    const data = createEmptyAssessment();
    data.functionalCapacity.clinicalFrailtyScale = 6;
    data.functionalCapacity.miniCogPerformed = 'yes';
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'cognitive-assessment-indicated')).toBe(
      false
    );
  });

  it('fires sarcopenia-risk for a frail patient on a GLP-1 agonist', () => {
    const data = createEmptyAssessment();
    data.glp1Management.onGlp1ReceptorAgonist = 'yes';
    data.functionalCapacity.clinicalFrailtyScale = 5;
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'sarcopenia-risk')).toBe(true);
  });

  it('fires dehydration-aki-risk for a frail patient on a GLP-1 agonist with GI symptoms', () => {
    const data = createEmptyAssessment();
    data.glp1Management.onGlp1ReceptorAgonist = 'yes';
    data.glp1Management.glp1GiSymptoms = 'yes';
    data.functionalCapacity.clinicalFrailtyScale = 5;
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'dehydration-aki-risk')).toBe(true);
  });

  it('fires rebound-glycaemic-risk when a held GLP-1 agonist meets insulin-requiring diabetes', () => {
    const data = createEmptyAssessment();
    data.glp1Management.onGlp1ReceptorAgonist = 'yes';
    data.glp1Management.glp1HeldPerGuideline = 'yes';
    data.endocrine.diabetesOnInsulin = 'yes';
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'rebound-glycaemic-risk')).toBe(true);
  });

  it('does not fire rebound-glycaemic-risk when the GLP-1 agonist was continued', () => {
    const data = createEmptyAssessment();
    data.glp1Management.onGlp1ReceptorAgonist = 'yes';
    data.endocrine.diabetesOnInsulin = 'yes';
    const r = calculateASA(data);
    expect(r.additionalFlags.some((f) => f.category === 'rebound-glycaemic-risk')).toBe(false);
  });
});

describe('incomplete assessments', () => {
  it('withholds every reassuring result from a blank assessment', () => {
    const r = calculateASA(createEmptyAssessment());
    expect(r.computedAsaGrade).toBe('');
    expect(r.compositeRisk).toBe('');
    expect(r.rcriScore).toBeNull();
    expect(r.stopbangScore).toBeNull();
    expect(r.additionalFlags.map((f) => f.flagId)).toEqual(['F-INCOMPLETE']);
  });

  it('withholds ASA I while one scored item is unanswered, and names it', () => {
    const data = healthyAdult();
    data.respiratory.copd = '';
    const r = calculateASA(data);
    expect(r.computedAsaGrade).toBe('');
    expect(r.compositeRisk).toBe('');
    expect(r.missingItems).toEqual(['COPD']);
    expect(r.additionalFlags[0].description).toBe('1 scored item not answered: COPD');
  });

  it('shows a raised grade as provisional', () => {
    const data = createEmptyAssessment();
    data.cardiovascular.recentMiWithin3Months = 'yes';
    const r = calculateASA(data);
    expect(r.computedAsaGrade).toBe('IV');
    expect(r.provisional.asa).toBe(true);
    expect(r.compositeRisk).toBe('high');
    expect(r.provisional.compositeRisk).toBe(true);
  });

  it('keeps a STOP-BANG score of 3 or more but withholds a lower partial score', () => {
    const data = createEmptyAssessment();
    data.airway.stopbangSnoring = 'yes';
    data.airway.stopbangTired = 'yes';
    expect(calculateASA(data).stopbangScore).toBeNull();
    data.airway.stopbangPressure = 'yes';
    const r = calculateASA(data);
    expect(r.stopbangScore).toBe(3);
    expect(r.provisional.stopbang).toBe(true);
  });

  it('withholds "robust" from a partly answered Fried phenotype', () => {
    const data = healthyAdult();
    data.functionalCapacity.friedWeakness = 'no';
    const r = calculateASA(data);
    expect(r.friedPhenotypeScore).toBeNull();
    expect(r.friedFrailtyCategory).toBe('');
    expect(r.compositeRisk).toBe('');
  });
});

describe('safety flags on partial answers', () => {
  const ids = (data: ReturnType<typeof createEmptyAssessment>) =>
    calculateASA(data).additionalFlags.map((f) => f.flagId);

  it('raises the malignant hyperthermia flag for a family history', () => {
    const data = healthyAdult();
    data.airway.familyHistoryAnaestheticComplications = 'yes';
    data.airway.previousAnaestheticIssues = 'yes';
    expect(ids(data)).toEqual(['F-MALIGNANT-HYPERTHERMIA', 'F-PREVIOUS-ANAESTHETIC-ISSUE']);
  });

  it('does not wait for latex severity, COVID-19 days or room air', () => {
    const data = healthyAdult();
    data.allergies.push({
      allergen: 'Latex',
      category: 'latex',
      reactionType: '',
      reactionSeverity: '',
      reactionNotes: '',
      verified: ''
    });
    data.respiratory.covidHistory = 'recent';
    data.vitals.spo2Percent = 90;
    data.vitals.onRoomAir = '';
    expect(ids(data)).toEqual(['F-SEVERE-RESPIRATORY', 'F-RECENT-COVID', 'F-LATEX']);
  });
});
