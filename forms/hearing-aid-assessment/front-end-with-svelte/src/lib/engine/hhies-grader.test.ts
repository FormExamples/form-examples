import { describe, it, expect } from 'vitest';
import { calculateHHIES } from './hhies-grader';
import { detectAdditionalFlags } from './flagged-issues';
import { hhiesQuestions } from './hhies-rules';
import { hhiesCategoryText, hhiesScoreText } from './utils';
import type { AssessmentData } from './types';

function createHealthyPatient(): AssessmentData {
  return {
    demographics: {
      givenName: 'Jane',
      familyName: 'Smith',
      dateOfBirth: '1950-06-15',
      sex: 'female'
    },
    hearingHistory: {
      onsetType: 'gradual',
      duration: '3 years',
      affectedEar: 'both',
      familyHistory: 'no',
      noiseExposure: 'no',
      tinnitus: 'no',
      vertigo: 'no',
      earSurgery: 'no',
      ototoxicMedications: 'no'
    },
    hhiesQuestionnaire: {
      q1: 0,
      q2: 0,
      q3: 0,
      q4: 0,
      q5: 0,
      q6: 0,
      q7: 0,
      q8: 0,
      q9: 0,
      q10: 0
    },
    communicationDifficulties: {
      quietConversation: 'none',
      groupConversation: 'slight',
      telephone: 'none',
      television: 'none',
      publicPlaces: 'none',
      workDifficulty: 'none'
    },
    currentHearingAids: {
      hasHearingAids: 'no',
      leftAidType: '',
      rightAidType: '',
      aidAge: '',
      satisfaction: '',
      dailyUseHours: null,
      difficulties: ''
    },
    earExamination: {
      leftExternalEar: 'Normal',
      rightExternalEar: 'Normal',
      leftTympanicMembrane: 'Normal',
      rightTympanicMembrane: 'Normal',
      cerumenLeft: 'no',
      cerumenRight: 'no',
      abnormalities: ''
    },
    audiogramResults: {
      leftPTA: 20,
      rightPTA: 22,
      leftSRT: 20,
      rightSRT: 22,
      leftWordRecognition: 96,
      rightWordRecognition: 94,
      hearingLossType: 'sensorineural'
    },
    lifestyleNeeds: {
      socialActivity: 'Active social life',
      occupationRequirements: 'Retired',
      hobbies: 'Reading, gardening',
      technologyComfort: 'comfortable',
      dexterity: 'good',
      visionStatus: 'good'
    },
    expectationsGoals: {
      primaryGoal: 'Better conversation in groups',
      realisticExpectations: 'yes',
      willingnessToWear: 'willing',
      budgetConcerns: 'mild',
      cosmeticConcerns: 'none'
    }
  };
}

describe('HHIE-S Grading Engine', () => {
  it('returns HHIE-S 0 for a patient with no hearing handicap', () => {
    const data = createHealthyPatient();
    const result = calculateHHIES(data);
    expect(result.hhiesScore).toBe(0);
    expect(result.hhiesCategoryLabel).toBe('No handicap');
    expect(result.firedRules).toHaveLength(0);
  });

  it('returns No handicap (0-8) for minimal symptoms', () => {
    const data = createHealthyPatient();
    data.hhiesQuestionnaire.q1 = 2;
    data.hhiesQuestionnaire.q3 = 4;

    const result = calculateHHIES(data);
    expect(result.hhiesScore).toBe(6);
    expect(result.hhiesCategoryLabel).toBe('No handicap');
    expect(result.firedRules.length).toBeGreaterThanOrEqual(2);
  });

  it('returns Mild to moderate handicap (10-24) for moderate symptoms', () => {
    const data = createHealthyPatient();
    data.hhiesQuestionnaire.q1 = 4;
    data.hhiesQuestionnaire.q2 = 2;
    data.hhiesQuestionnaire.q3 = 4;
    data.hhiesQuestionnaire.q8 = 4;

    const result = calculateHHIES(data);
    expect(result.hhiesScore).toBe(14);
    expect(result.hhiesCategoryLabel).toBe('Mild to moderate handicap');
  });

  it('returns Significant handicap (26-40) for severe impact', () => {
    const data = createHealthyPatient();
    data.hhiesQuestionnaire.q1 = 4;
    data.hhiesQuestionnaire.q2 = 4;
    data.hhiesQuestionnaire.q3 = 4;
    data.hhiesQuestionnaire.q4 = 4;
    data.hhiesQuestionnaire.q5 = 4;
    data.hhiesQuestionnaire.q6 = 2;
    data.hhiesQuestionnaire.q7 = 4;

    const result = calculateHHIES(data);
    expect(result.hhiesScore).toBe(26);
    expect(result.hhiesCategoryLabel).toBe('Significant handicap');
  });

  it('returns maximum score (40) for all Yes responses', () => {
    const data = createHealthyPatient();
    data.hhiesQuestionnaire.q1 = 4;
    data.hhiesQuestionnaire.q2 = 4;
    data.hhiesQuestionnaire.q3 = 4;
    data.hhiesQuestionnaire.q4 = 4;
    data.hhiesQuestionnaire.q5 = 4;
    data.hhiesQuestionnaire.q6 = 4;
    data.hhiesQuestionnaire.q7 = 4;
    data.hhiesQuestionnaire.q8 = 4;
    data.hhiesQuestionnaire.q9 = 4;
    data.hhiesQuestionnaire.q10 = 4;

    const result = calculateHHIES(data);
    expect(result.hhiesScore).toBe(40);
    expect(result.hhiesCategoryLabel).toBe('Significant handicap');
  });

  it('detects all question IDs are unique', () => {
    const ids = hhiesQuestions.map((q) => q.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('puts the band edges where Lichtenstein et al. 1988 do', () => {
    /** "Yes" to the first n questions, "no" to the rest: n × 4. */
    const yesTo = (n: number) => {
      const data = createHealthyPatient();
      const q = data.hhiesQuestionnaire;
      for (let i = 1; i <= n; i++) q[`q${i}` as keyof typeof q] = 4;
      return data;
    };
    expect(calculateHHIES(yesTo(2))).toMatchObject({
      hhiesScore: 8,
      hhiesCategoryLabel: 'No handicap'
    });
    expect(calculateHHIES(yesTo(6))).toMatchObject({
      hhiesScore: 24,
      hhiesCategoryLabel: 'Mild to moderate handicap'
    });
    const ten = yesTo(2);
    ten.hhiesQuestionnaire.q3 = 2;
    expect(calculateHHIES(ten).hhiesCategoryLabel).toBe('Mild to moderate handicap');
    const twentySix = yesTo(6);
    twentySix.hhiesQuestionnaire.q7 = 2;
    expect(calculateHHIES(twentySix).hhiesCategoryLabel).toBe('Significant handicap');
  });

  it('labels each item emotional or social as published', () => {
    const emotional = hhiesQuestions.filter((q) => q.domain === 'Emotional');
    expect(emotional.map((q) => q.questionNumber)).toEqual([1, 2, 4, 7, 9]);
    const social = hhiesQuestions.filter((q) => q.domain === 'Social/Situational');
    expect(social.map((q) => q.questionNumber)).toEqual([3, 5, 6, 8, 10]);
  });
});

describe('unanswered questions', () => {
  const incompleteFlag = (data: AssessmentData) =>
    detectAdditionalFlags(data).find((f) => f.id === 'FLAG-INCOMPLETE-001');

  it('withholds the total and "No handicap" while a question is unanswered', () => {
    const data = createHealthyPatient();
    data.hhiesQuestionnaire.q1 = 4;
    data.hhiesQuestionnaire.q2 = null;
    data.hhiesQuestionnaire.q3 = 4;
    data.hhiesQuestionnaire.q10 = null;

    const result = calculateHHIES(data);
    expect(result.hhiesScore).toBeNull();
    expect(result.hhiesCategoryLabel).toBe('');
    expect(result.provisional).toBe(false);
    expect(hhiesScoreText(result.hhiesScore, result.provisional)).toBe('Incomplete');
    expect(hhiesCategoryText(result.hhiesCategoryLabel, result.provisional)).toBe('Incomplete');
    expect(incompleteFlag(data)?.message).toContain('not yet answered: 2, 10.');
  });

  it('gives a band the answers have already reached, as a lower bound', () => {
    const data = createHealthyPatient();
    data.hhiesQuestionnaire.q1 = 4;
    data.hhiesQuestionnaire.q3 = 4;
    data.hhiesQuestionnaire.q5 = 2;
    data.hhiesQuestionnaire.q9 = null;

    const result = calculateHHIES(data);
    expect(result).toMatchObject({ hhiesScore: 10, provisional: true });
    expect(hhiesScoreText(result.hhiesScore, result.provisional)).toBe('At least 10/40');
    expect(hhiesCategoryText(result.hhiesCategoryLabel, result.provisional)).toBe(
      'At least mild to moderate handicap'
    );
  });

  it('does not call the highest band "at least"', () => {
    expect(hhiesCategoryText('Significant handicap', true)).toBe('Significant handicap');
  });

  it('counts "No" as an answer', () => {
    const data = createHealthyPatient();
    expect(calculateHHIES(data)).toMatchObject({ hhiesScore: 0, provisional: false });
    expect(incompleteFlag(data)).toBeUndefined();
  });
});

describe('Additional Flags Detection', () => {
  it('returns no flags for healthy patient with normal hearing', () => {
    const data = createHealthyPatient();
    const flags = detectAdditionalFlags(data);
    expect(flags).toHaveLength(0);
  });

  it('flags sudden onset hearing loss', () => {
    const data = createHealthyPatient();
    data.hearingHistory.onsetType = 'sudden';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-SUDDEN-001')).toBe(true);
  });

  it('flags unilateral hearing loss', () => {
    const data = createHealthyPatient();
    data.hearingHistory.affectedEar = 'left';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-UNILATERAL-001')).toBe(true);
  });

  it('flags tinnitus', () => {
    const data = createHealthyPatient();
    data.hearingHistory.tinnitus = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-TINNITUS-001')).toBe(true);
  });

  it('flags vertigo', () => {
    const data = createHealthyPatient();
    data.hearingHistory.vertigo = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-VERTIGO-001')).toBe(true);
  });

  it('flags ear surgery history', () => {
    const data = createHealthyPatient();
    data.hearingHistory.earSurgery = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-SURGERY-001')).toBe(true);
  });

  it('flags asymmetric hearing loss', () => {
    const data = createHealthyPatient();
    data.audiogramResults.leftPTA = 45;
    data.audiogramResults.rightPTA = 20;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-ASYMMETRIC-001')).toBe(true);
  });

  it('flags poor word recognition', () => {
    const data = createHealthyPatient();
    data.audiogramResults.leftWordRecognition = 40;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-WORD-RECOG-001')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const data = createHealthyPatient();
    data.hearingHistory.onsetType = 'sudden';
    data.hearingHistory.tinnitus = 'yes';
    data.hearingHistory.noiseExposure = 'yes';
    const flags = detectAdditionalFlags(data);
    const priorities = flags.map((f) => f.priority);
    const sortedPriorities = [...priorities].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a] - order[b];
    });
    expect(priorities).toEqual(sortedPriorities);
  });
});
