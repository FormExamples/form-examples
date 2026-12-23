import { describe, it, expect } from 'vitest';
import { calculatePcl5 } from './pcl5-grader';
import { categoryText, scoreText } from './utils';
import type { AssessmentData, PclItemScore } from './types';

function makeAssessment(overrides: Partial<AssessmentData> = {}): AssessmentData {
  const zero = (): PclItemScore => 0;
  return {
    demographics: {
      givenName: 'Test',
      familyName: 'Patient',
      dateOfBirth: '1990-01-01',
      sex: 'other'
    },
    traumaEvent: { eventDescription: 'Specified event', eventDate: '2025-01-01', isOngoing: false },
    clusterBIntrusion: {
      item1RepeatedDisturbingMemories: zero(),
      item2RepeatedDisturbingDreams: zero(),
      item3FeelingReliving: zero(),
      item4FeelingUpsetByReminders: zero(),
      item5StrongPhysicalReactions: zero()
    },
    clusterCAvoidance: {
      item6AvoidingMemoriesThoughtsFeelings: zero(),
      item7AvoidingExternalReminders: zero()
    },
    clusterDNegativeAlterations: {
      item8TroubleRememberingImportantParts: zero(),
      item9StrongNegativeBeliefs: zero(),
      item10BlamingSelfOrOthers: zero(),
      item11StrongNegativeFeelings: zero(),
      item12LossOfInterest: zero(),
      item13FeelingDistantFromOthers: zero(),
      item14TroubleExperiencingPositiveFeelings: zero()
    },
    clusterEArousalReactivity: {
      item15IrritableOrAggressive: zero(),
      item16RecklessOrSelfDestructive: zero(),
      item17SuperAlertOrOnGuard: zero(),
      item18JumpyOrEasilyStartled: zero(),
      item19DifficultyConcentrating: zero(),
      item20TroubleSleeping: zero()
    },
    ...overrides
  };
}

/** Every PCL-5 item unanswered. */
function makeBlank(): AssessmentData {
  const a = makeAssessment();
  for (const cluster of [
    a.clusterBIntrusion,
    a.clusterCAvoidance,
    a.clusterDNegativeAlterations,
    a.clusterEArousalReactivity
  ])
    for (const key of Object.keys(cluster))
      (cluster as unknown as Record<string, PclItemScore>)[key] = null;
  return a;
}

describe('PCL-5 grader', () => {
  it('all-zero responses yield total 0, below the cut-off', () => {
    const result = calculatePcl5(makeAssessment());
    expect(result.totalScore).toBe(0);
    expect(result.category).toBe('Below cut-off');
    expect(result.probableDsm5Diagnosis).toBe(false);
  });

  it('all-4 responses yield total 80, at or above the cut-off', () => {
    const all4 = makeAssessment();
    for (const cluster of [
      all4.clusterBIntrusion,
      all4.clusterCAvoidance,
      all4.clusterDNegativeAlterations,
      all4.clusterEArousalReactivity
    ]) {
      for (const key of Object.keys(cluster)) {
        (cluster as unknown as Record<string, PclItemScore>)[key] = 4;
      }
    }
    const result = calculatePcl5(all4);
    expect(result.totalScore).toBe(80);
    expect(result.category).toBe('At or above cut-off');
    expect(result.probableDsm5Diagnosis).toBe(true);
  });

  it('just-at-cutoff (33) is at or above the cut-off', () => {
    const a = makeAssessment();
    // 33 total split: B=5, C=4, D=14, E=10 (sums to 33)
    a.clusterBIntrusion.item1RepeatedDisturbingMemories = 2;
    a.clusterBIntrusion.item2RepeatedDisturbingDreams = 3;
    a.clusterCAvoidance.item6AvoidingMemoriesThoughtsFeelings = 2;
    a.clusterCAvoidance.item7AvoidingExternalReminders = 2;
    a.clusterDNegativeAlterations.item8TroubleRememberingImportantParts = 2;
    a.clusterDNegativeAlterations.item9StrongNegativeBeliefs = 2;
    a.clusterDNegativeAlterations.item10BlamingSelfOrOthers = 2;
    a.clusterDNegativeAlterations.item11StrongNegativeFeelings = 2;
    a.clusterDNegativeAlterations.item12LossOfInterest = 2;
    a.clusterDNegativeAlterations.item13FeelingDistantFromOthers = 2;
    a.clusterDNegativeAlterations.item14TroubleExperiencingPositiveFeelings = 2;
    a.clusterEArousalReactivity.item15IrritableOrAggressive = 2;
    a.clusterEArousalReactivity.item17SuperAlertOrOnGuard = 2;
    a.clusterEArousalReactivity.item18JumpyOrEasilyStartled = 2;
    a.clusterEArousalReactivity.item19DifficultyConcentrating = 2;
    a.clusterEArousalReactivity.item20TroubleSleeping = 2;
    const result = calculatePcl5(a);
    expect(result.totalScore).toBe(33);
    expect(result.category).toBe('At or above cut-off');
    expect(result.probableDsm5Diagnosis).toBe(true);
  });

  it('flags self-harm when item 16 is ≥ 3', () => {
    const a = makeAssessment();
    a.clusterEArousalReactivity.item16RecklessOrSelfDestructive = 3;
    const result = calculatePcl5(a);
    expect(result.additionalFlags.find((f) => f.id === 'FLAG-SELFHARM-001')?.priority).toBe(
      'critical'
    );
  });

  it('meets the DSM-5 pattern on its own rule, below the cut-off', () => {
    const a = makeAssessment();
    a.clusterBIntrusion.item1RepeatedDisturbingMemories = 2;
    a.clusterCAvoidance.item6AvoidingMemoriesThoughtsFeelings = 2;
    a.clusterDNegativeAlterations.item8TroubleRememberingImportantParts = 2;
    a.clusterDNegativeAlterations.item9StrongNegativeBeliefs = 2;
    a.clusterEArousalReactivity.item15IrritableOrAggressive = 2;
    a.clusterEArousalReactivity.item17SuperAlertOrOnGuard = 2;
    const result = calculatePcl5(a);
    expect(result.totalScore).toBe(12);
    expect(result.category).toBe('Below cut-off');
    expect(result.probableDsm5Diagnosis).toBe(true);
    expect(result.additionalFlags.map((f) => f.id)).toEqual(['FLAG-STRUCTURED-INTERVIEW-001']);
  });

  it('flags ongoing trauma', () => {
    const a = makeAssessment();
    a.traumaEvent.isOngoing = true;
    expect(calculatePcl5(a).additionalFlags.map((f) => f.id)).toEqual(['FLAG-TRAUMA-ONGOING-001']);
  });

  it('gives no result for a blank questionnaire', () => {
    const result = calculatePcl5(makeBlank());
    expect(result.totalScore).toBeNull();
    expect(result.category).toBe('');
    expect(result.probableDsm5Diagnosis).toBeNull();
    expect(result.additionalFlags.map((f) => f.id)).toContain('FLAG-NOT-ASSESSED-001');
    expect(categoryText(result.category, result.provisional)).toBe('Incomplete');
  });

  it('withholds "below" while one item is unanswered', () => {
    const a = makeAssessment();
    a.clusterEArousalReactivity.item20TroubleSleeping = null;
    const result = calculatePcl5(a);
    expect(result.totalScore).toBeNull();
    expect(result.category).toBe('');
    expect(result.clusterScores).toEqual({ b: 0, c: 0, d: 0, e: null });
    expect(result.probableDsm5Diagnosis).toBe(false);
    expect(result.additionalFlags.map((f) => f.id)).toEqual(['FLAG-NOT-ASSESSED-002']);
  });

  it('marks the result provisional when the answers so far reach the cut-off', () => {
    const a = makeBlank();
    for (const cluster of [a.clusterBIntrusion, a.clusterCAvoidance, a.clusterDNegativeAlterations])
      for (const key of Object.keys(cluster))
        (cluster as unknown as Record<string, PclItemScore>)[key] = 3;
    const result = calculatePcl5(a);
    expect(result.totalScore).toBeNull();
    expect(result.answeredTotal).toBe(42);
    expect(result.category).toBe('At or above cut-off');
    expect(result.provisional).toBe(true);
    expect(result.probableDsm5Diagnosis).toBeNull();
    expect(scoreText(result.totalScore, result.answeredTotal, result.provisional)).toBe(
      'At least 42 / 80'
    );
  });
});
