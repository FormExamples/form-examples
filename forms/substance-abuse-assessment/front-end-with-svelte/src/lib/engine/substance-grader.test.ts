import { describe, it, expect } from 'vitest';
import { calculateSubstanceGrade } from './substance-grader';
import { detectAdditionalFlags } from './flagged-issues';
import {
  gradeAudit,
  gradeDast,
  auditRiskCategory,
  dastRiskCategory,
  riskLevelLabel
} from './utils';
import type { AssessmentData } from './types';

/** A blank assessment with all fields at their unanswered defaults (no store dependency). */
function blank(): AssessmentData {
  return {
    demographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      sex: '',
      weight: null,
      height: null,
      bmi: null
    },
    alcoholUseAudit: {
      auditQ1Frequency: null,
      auditQ2TypicalQuantity: null,
      auditQ3BingeFrequency: null,
      auditQ4ImpairedControl: null,
      auditQ5FailedExpectations: null,
      auditQ6MorningDrinking: null,
      auditQ7Guilt: null,
      auditQ8Blackout: null,
      auditQ9Injury: null,
      auditQ10Concern: null
    },
    drugUseDast: {
      dastQ1NonMedicalUse: '',
      dastQ2PolyDrug: '',
      dastQ3AbleToStop: '',
      dastQ4Blackouts: '',
      dastQ5Guilt: '',
      dastQ6Complaints: '',
      dastQ7Neglect: '',
      dastQ8IllegalActivities: '',
      dastQ9Withdrawal: '',
      dastQ10MedicalProblems: ''
    },
    substanceUseHistory: {
      ageFirstAlcoholUse: null,
      ageFirstDrugUse: null,
      primarySubstance: '',
      primarySubstanceOther: '',
      secondarySubstances: '',
      routeOfAdministration: '',
      frequencyOfUse: '',
      durationOfUse: '',
      lastUseDate: '',
      currentUseStatus: '',
      ivDrugUse: '',
      needleSharing: ''
    },
    withdrawalAssessment: {
      currentlyInWithdrawal: '',
      withdrawalSubstance: '',
      tremor: '',
      sweating: '',
      nauseaVomiting: '',
      anxiety: '',
      agitation: '',
      seizureHistory: '',
      deliriumTremensHistory: '',
      hallucinations: '',
      lastDrinkDrugHours: null,
      withdrawalSeverity: '',
      medicallySupervisedDetoxNeeded: ''
    },
    mentalHealthComorbidities: {
      depression: '',
      depressionSeverity: '',
      anxietyDisorder: '',
      anxietyDisorderType: '',
      ptsd: '',
      ptsdDetails: '',
      bipolarDisorder: '',
      psychosis: '',
      personalityDisorder: '',
      eatingDisorder: '',
      adhd: '',
      suicidalIdeation: '',
      suicidalIdeationCurrent: '',
      selfHarmHistory: '',
      previousSuicideAttempts: '',
      psychiatricMedication: '',
      psychiatricMedicationDetails: ''
    },
    physicalHealthImpact: {
      liverDisease: '',
      liverDiseaseType: '',
      hepatitisB: '',
      hepatitisC: '',
      hivStatus: '',
      cardiovascularIssues: '',
      cardiovascularDetails: '',
      respiratoryIssues: '',
      respiratoryDetails: '',
      gastrointestinalIssues: '',
      gastrointestinalDetails: '',
      neurologicalIssues: '',
      neurologicalDetails: '',
      nutritionalDeficiency: '',
      chronicPain: '',
      chronicPainDetails: '',
      overdoseHistory: '',
      overdoseCount: null,
      lastOverdoseDate: ''
    },
    socialLegalImpact: {
      employmentStatus: '',
      occupation: '',
      employmentAffected: '',
      housingStatus: '',
      relationshipStatus: '',
      relationshipImpact: 'none',
      dependents: null,
      childrenSafeguardingConcerns: '',
      socialSupport: '',
      criminalRecord: '',
      criminalRecordDetails: '',
      currentLegalIssues: '',
      currentLegalDetails: '',
      duiDwiHistory: '',
      financialDifficulties: '',
      domesticViolence: '',
      domesticViolenceDetails: ''
    },
    previousTreatmentHistory: {
      previousTreatment: '',
      numberOfTreatmentEpisodes: null,
      previousDetox: '',
      detoxSetting: '',
      previousRehab: '',
      rehabType: '',
      previousCounselling: '',
      counsellingType: '',
      previousMedicationAssisted: '',
      matMedication: '',
      selfHelpGroups: '',
      selfHelpGroupType: '',
      longestPeriodAbstinent: '',
      relapseTriggers: ''
    },
    treatmentPlanningGoals: {
      treatmentGoal: '',
      readinessToChange: '',
      motivationLevel: '',
      preferredTreatmentSetting: '',
      interestedInCounselling: '',
      interestedInMedication: '',
      interestedInSelfHelp: '',
      barriersToTreatment: '',
      supportNetworkAvailable: '',
      supportNetworkDetails: '',
      riskOfRelapse: '',
      safetyPlanNeeded: '',
      naloxoneProvided: '',
      followUpPlan: ''
    }
  };
}

describe('AUDIT scoring', () => {
  it('sums the ten AUDIT items', () => {
    const d = blank();
    d.alcoholUseAudit.auditQ1Frequency = 4;
    d.alcoholUseAudit.auditQ2TypicalQuantity = 4;
    d.alcoholUseAudit.auditQ3BingeFrequency = 4;
    expect(gradeAudit(d.alcoholUseAudit)).toMatchObject({
      score: null,
      minimumScore: 12,
      category: 'hazardous',
      provisional: true,
      unanswered: [4, 5, 6, 7, 8, 9, 10]
    });
  });

  it('scores the questions WHO skips as 0', () => {
    const d = blank();
    d.alcoholUseAudit.auditQ1Frequency = 0;
    expect(gradeAudit(d.alcoholUseAudit).unanswered).toEqual([9, 10]);
    d.alcoholUseAudit.auditQ1Frequency = 1;
    d.alcoholUseAudit.auditQ2TypicalQuantity = 0;
    d.alcoholUseAudit.auditQ3BingeFrequency = 0;
    d.alcoholUseAudit.auditQ9Injury = 0;
    d.alcoholUseAudit.auditQ10Concern = 0;
    expect(gradeAudit(d.alcoholUseAudit)).toMatchObject({ score: 1, category: 'low-risk' });
  });

  it('maps scores to risk categories', () => {
    expect(auditRiskCategory(5)).toBe('low-risk');
    expect(auditRiskCategory(10)).toBe('hazardous');
    expect(auditRiskCategory(17)).toBe('harmful');
    expect(auditRiskCategory(25)).toBe('dependence-likely');
  });
});

describe('DAST-10 scoring', () => {
  it('scores yes answers and the inverse Q3', () => {
    const d = blank();
    d.drugUseDast.dastQ1NonMedicalUse = 'yes';
    d.drugUseDast.dastQ2PolyDrug = 'yes';
    d.drugUseDast.dastQ3AbleToStop = 'no'; // inverse: scores
    expect(gradeDast(d.drugUseDast)).toMatchObject({
      score: null,
      minimumScore: 3,
      category: 'moderate'
    });
  });

  it('maps scores to risk categories', () => {
    expect(dastRiskCategory(0)).toBe('no-problems');
    expect(dastRiskCategory(2)).toBe('low');
    expect(dastRiskCategory(4)).toBe('moderate');
    expect(dastRiskCategory(7)).toBe('substantial');
    expect(dastRiskCategory(10)).toBe('severe');
  });
});

describe('calculateSubstanceGrade', () => {
  it('withholds every result for a blank assessment', () => {
    const result = calculateSubstanceGrade(blank());
    expect(result.overallRisk).toBe('');
    expect(result.auditScore).toBeNull();
    expect(result.auditRiskCategory).toBe('');
    expect(result.dastScore).toBeNull();
    expect(result.dastRiskCategory).toBe('');
    expect(riskLevelLabel(result.overallRisk)).toBe('Incomplete');
  });

  it('is low only when every question it depends on is answered', () => {
    const d = blank();
    // Q1 "Never" leaves only Q9 and Q10 of AUDIT to ask.
    Object.assign(d.alcoholUseAudit, { auditQ1Frequency: 0, auditQ9Injury: 0, auditQ10Concern: 0 });
    for (const key of Object.keys(d.drugUseDast)) {
      Object.assign(d.drugUseDast, { [key]: key === 'dastQ3AbleToStop' ? 'yes' : 'no' });
    }
    d.substanceUseHistory.ivDrugUse = 'no';
    Object.assign(d.withdrawalAssessment, {
      currentlyInWithdrawal: 'no',
      seizureHistory: 'no',
      deliriumTremensHistory: 'no',
      hallucinations: 'no'
    });
    Object.assign(d.mentalHealthComorbidities, {
      depression: 'no',
      ptsd: 'no',
      psychosis: 'no',
      suicidalIdeation: 'no',
      previousSuicideAttempts: 'no'
    });
    Object.assign(d.physicalHealthImpact, {
      liverDisease: 'no',
      hepatitisC: 'no',
      hivStatus: 'negative',
      overdoseHistory: 'no'
    });
    Object.assign(d.socialLegalImpact, {
      housingStatus: 'stable',
      childrenSafeguardingConcerns: 'no',
      socialSupport: 'good',
      domesticViolence: 'no'
    });
    expect(calculateSubstanceGrade(d).overallRisk).toBe('low');
    d.mentalHealthComorbidities.suicidalIdeation = '';
    d.mentalHealthComorbidities.suicidalIdeationCurrent = '';
    const result = calculateSubstanceGrade(d);
    expect(result.overallRisk).toBe('');
    expect(result.additionalFlags[0].message).toContain('current suicidal ideation');
  });

  it('returns critical risk for active withdrawal', () => {
    const d = blank();
    d.withdrawalAssessment.currentlyInWithdrawal = 'yes';
    const result = calculateSubstanceGrade(d);
    expect(result.overallRisk).toBe('critical');
    expect(result.firedRules.some((r) => r.id === 'WD-001')).toBe(true);
  });

  it('returns critical risk for a high AUDIT score', () => {
    const d = blank();
    d.alcoholUseAudit.auditQ1Frequency = 4;
    d.alcoholUseAudit.auditQ2TypicalQuantity = 4;
    d.alcoholUseAudit.auditQ3BingeFrequency = 4;
    d.alcoholUseAudit.auditQ4ImpairedControl = 4;
    d.alcoholUseAudit.auditQ5FailedExpectations = 4;
    const result = calculateSubstanceGrade(d);
    expect(result.auditMinimumScore).toBe(20);
    expect(result.auditRiskCategory).toBe('dependence-likely');
    expect(result.auditProvisional).toBe(false);
    expect(result.overallRisk).toBe('critical');
  });
});

describe('detectAdditionalFlags', () => {
  it('flags current suicidal ideation as high priority', () => {
    const d = blank();
    d.mentalHealthComorbidities.suicidalIdeationCurrent = 'yes';
    const flags = detectAdditionalFlags(d);
    expect(flags.some((f) => f.id === 'FLAG-SI-001' && f.priority === 'high')).toBe(true);
  });

  it('flags needle sharing for BBV screening', () => {
    const d = blank();
    d.substanceUseHistory.needleSharing = 'yes';
    const flags = detectAdditionalFlags(d);
    expect(flags.some((f) => f.id === 'FLAG-BBV-001')).toBe(true);
  });

  it('names the unanswered questions of a blank assessment', () => {
    const flags = detectAdditionalFlags(blank());
    expect(flags.map((f) => f.id)).toEqual(['FLAG-INCOMPLETE-001']);
    expect(flags[0].message).toContain('AUDIT item(s) 1, 2, 3');
  });
});
