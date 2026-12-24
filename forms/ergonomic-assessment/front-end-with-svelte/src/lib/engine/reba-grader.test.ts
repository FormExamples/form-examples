import { describe, it, expect } from 'vitest';
import { calculateREBA } from './reba-grader';
import { detectAdditionalFlags } from './flagged-issues';
import { tableA, tableB, tableC } from './reba-rules';
import { rebaResultLabel } from './utils';
import type { AssessmentData } from './types';

function createLowRiskSubject(): AssessmentData {
  return {
    demographics: {
      givenName: 'Jane',
      familyName: 'Smith',
      dateOfBirth: '1990-05-15',
      sex: 'female',
      occupation: 'Office worker',
      employer: 'Acme Corp',
      jobTitle: 'Software Developer',
      yearsInRole: 5
    },
    workstationSetup: {
      deskHeight: 'correct',
      chairType: 'adjustable',
      chairAdjustability: 'yes',
      monitorPosition: 'correct',
      monitorDistance: '40-70cm',
      monitorHeight: 'at-eye-level',
      keyboardPlacement: 'correct',
      mousePlacement: 'beside-keyboard',
      lighting: 'adequate',
      temperature: 'comfortable'
    },
    postureAssessment: {
      sittingPosture: 'upright',
      standingPosture: 'not-applicable',
      neckAngle: 'neutral',
      trunkAngle: 'neutral',
      shoulderPosition: 'neutral',
      wristDeviation: 'neutral',
      neckScore: 1,
      trunkScore: 1,
      legScore: 1,
      upperArmScore: 1,
      lowerArmScore: 1,
      wristScore: 1
    },
    repetitiveTasks: {
      taskDescription: 'Typing',
      frequency: 'occasionally',
      durationPerSession: 'less-than-1hr',
      forceRequired: 'none',
      vibrationExposure: 'no',
      cycleTimeSeconds: null,
      staticPosture: 'no',
      repeatedSmallMovements: 'no',
      rapidPostureChange: 'no'
    },
    manualHandling: {
      liftingFrequency: 'none',
      loadWeightKg: null,
      shockForce: 'no',
      couplingQuality: 'good',
      carryDistanceMetres: null,
      pushPullForces: 'none',
      teamLifting: '',
      mechanicalAidsAvailable: ''
    },
    currentSymptoms: {
      painLocations: [],
      painSeverity: null,
      onsetDate: '',
      duration: '',
      aggravatingFactors: '',
      relievingFactors: '',
      impactOnWork: 'none'
    },
    medicalHistory: {
      musculoskeletalConditions: [],
      previousInjuries: '',
      surgeries: '',
      chronicPain: 'no',
      rsiCarpalTunnel: 'no',
      backProblems: 'no'
    },
    currentInterventions: {
      ergonomicEquipment: [],
      physiotherapy: 'no',
      occupationalTherapy: 'no',
      workplaceAdjustments: '',
      medications: ''
    },
    psychosocialFactors: {
      jobSatisfaction: 'satisfied',
      workload: 'manageable',
      stressLevel: 'low',
      breaksTaken: 'regular',
      autonomy: 'high',
      employerSupport: 'good'
    },
    recommendations: {
      equipmentChanges: '',
      workstationModifications: '',
      trainingRequired: '',
      breakSchedule: '',
      followUpDate: '',
      referrals: ''
    }
  };
}

/** The published worked example: 12 kg cases placed on the bottom layer of a pallet. */
function createPackingExample(): AssessmentData {
  const data = createLowRiskSubject();
  Object.assign(data.postureAssessment, {
    neckScore: 2,
    trunkScore: 5,
    legScore: 2,
    upperArmScore: 3,
    lowerArmScore: 2,
    wristScore: 2
  });
  data.manualHandling.loadWeightKg = 12;
  data.manualHandling.couplingQuality = 'fair';
  data.repetitiveTasks.rapidPostureChange = 'yes';
  return data;
}

describe('REBA Grading Engine', () => {
  it('returns score 1 (negligible risk) for a neutral posture with every input answered', () => {
    const result = calculateREBA(createLowRiskSubject());
    expect(result.rebaScore).toBe(1);
    expect(result.riskLevel).toBe('Negligible risk');
    expect(result.provisional).toBe(false);
  });

  it('scores the published case-packing example as 11, very high risk', () => {
    const result = calculateREBA(createPackingExample());
    const score = (id: string) => result.firedRules.find((r) => r.id === id)?.score;
    expect(score('REBA-SCORE-A')).toBe(9);
    expect(score('REBA-SCORE-B')).toBe(6);
    expect(score('REBA-SCORE-C')).toBe(10);
    expect(result.rebaScore).toBe(11);
    expect(result.riskLevel).toBe('Very high risk');
  });

  it('reaches 15 only from the tables and the activity score', () => {
    const data = createPackingExample();
    data.postureAssessment.neckScore = 3;
    data.postureAssessment.legScore = 4;
    data.postureAssessment.upperArmScore = 6;
    data.manualHandling.shockForce = 'yes';
    data.repetitiveTasks.staticPosture = 'yes';
    data.repetitiveTasks.repeatedSmallMovements = 'yes';
    expect(calculateREBA(data).rebaScore).toBe(15);
  });

  it('does not add points for symptoms, workstation or vibration', () => {
    const data = createLowRiskSubject();
    data.currentSymptoms.painSeverity = 9;
    data.workstationSetup.deskHeight = 'too-low';
    data.repetitiveTasks.vibrationExposure = 'yes';
    expect(calculateREBA(data).rebaScore).toBe(1);
  });

  it.each([
    [4.9, 0],
    [5, 1],
    [10, 1],
    [10.1, 2]
  ])('scores a load of %s kg as %i', (kg, expected) => {
    const data = createLowRiskSubject();
    data.manualHandling.loadWeightKg = kg;
    const load = calculateREBA(data).firedRules.find((r) => r.id === 'REBA-LOAD');
    expect(load?.score).toBe(expected);
  });

  it('withholds the risk level while only the lowest level is supported', () => {
    const data = createLowRiskSubject();
    data.postureAssessment.legScore = null;
    const result = calculateREBA(data);
    expect(result.rebaScore).toBeNull();
    expect(result.riskLevel).toBe('');
    expect(result.missingItems).toEqual(['Leg score']);
    expect(rebaResultLabel(result)).toBe('Incomplete');
    expect(detectAdditionalFlags(data).map((f) => f.id)).toContain('FLAG-INCOMPLETE-001');
  });

  it('shows a raised level as provisional when inputs are missing', () => {
    const data = createPackingExample();
    data.postureAssessment.upperArmScore = null;
    data.manualHandling.couplingQuality = '';
    data.repetitiveTasks.rapidPostureChange = '';
    const result = calculateREBA(data);
    expect(result.rebaScore).toBeNull();
    expect(result.minimumScore).toBe(9);
    expect(result.riskLevel).toBe('High risk');
    expect(result.provisional).toBe(true);
    expect(rebaResultLabel(result)).toBe('At least REBA 9 - High risk');
  });

  it('treats a regional score outside the published range as not recorded', () => {
    const data = createLowRiskSubject();
    data.postureAssessment.lowerArmScore = 3;
    expect(calculateREBA(data).missingItems).toEqual(['Lower arm score']);
  });

  it('never scores lower for a higher input', () => {
    const rising = (values: number[]) => values.every((v, i) => i === 0 || v >= values[i - 1]);
    for (const table of [...tableA, ...tableB, tableC]) {
      for (const row of table) expect(rising(row)).toBe(true);
      for (let c = 0; c < table[0].length; c++) expect(rising(table.map((r) => r[c]))).toBe(true);
    }
  });
});

describe('Additional Flags Detection', () => {
  it('returns no flags for low-risk subject', () => {
    const data = createLowRiskSubject();
    const flags = detectAdditionalFlags(data);
    expect(flags).toHaveLength(0);
  });

  it('flags a regional score below what the recorded angle allows', () => {
    const data = createLowRiskSubject();
    data.postureAssessment.trunkAngle = 'flexed-60-plus';
    expect(detectAdditionalFlags(data).map((f) => f.id)).toContain('FLAG-REBA-CHECK-001');
  });

  it('flags existing RSI', () => {
    const data = createLowRiskSubject();
    data.medicalHistory.rsiCarpalTunnel = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-RSI-001')).toBe(true);
  });

  it('flags heavy lifting without aids', () => {
    const data = createLowRiskSubject();
    data.manualHandling.loadWeightKg = 25;
    data.manualHandling.mechanicalAidsAvailable = 'no';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-MANUAL-001')).toBe(true);
  });

  it('flags no breaks taken', () => {
    const data = createLowRiskSubject();
    data.psychosocialFactors.breaksTaken = 'none';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-BREAKS-001')).toBe(true);
  });

  it('flags vibration exposure', () => {
    const data = createLowRiskSubject();
    data.repetitiveTasks.vibrationExposure = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-VIBRATION-001')).toBe(true);
  });

  it('flags severe pain', () => {
    const data = createLowRiskSubject();
    data.currentSymptoms.painSeverity = 9;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-PAIN-001')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const data = createLowRiskSubject();
    data.medicalHistory.rsiCarpalTunnel = 'yes';
    data.psychosocialFactors.breaksTaken = 'none';
    data.psychosocialFactors.employerSupport = 'poor';
    const flags = detectAdditionalFlags(data);
    const priorities = flags.map((f) => f.priority);
    const sortedPriorities = [...priorities].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a] - order[b];
    });
    expect(priorities).toEqual(sortedPriorities);
  });
});
