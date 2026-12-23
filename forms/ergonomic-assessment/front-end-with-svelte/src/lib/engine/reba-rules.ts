import type { AssessmentData } from './types';

// The published REBA scoring tables and the inputs they need.
//
// Source: Hignett S, McAtamney L. Rapid Entire Body Assessment (REBA).
// Applied Ergonomics 2000;31(2):201-205, as set out in the REBA employee
// assessment worksheet. See doc/scoring-rules.md.

/** Table A, read as [neck - 1][trunk - 1][legs - 1]. */
export const tableA: number[][][] = [
  [
    [1, 2, 3, 4],
    [2, 3, 4, 5],
    [2, 4, 5, 6],
    [3, 5, 6, 7],
    [4, 6, 7, 8]
  ],
  [
    [1, 2, 3, 4],
    [3, 4, 5, 6],
    [4, 5, 6, 7],
    [5, 6, 7, 8],
    [6, 7, 8, 9]
  ],
  [
    [3, 3, 5, 6],
    [4, 5, 6, 7],
    [5, 6, 7, 8],
    [6, 7, 8, 9],
    [7, 8, 9, 9]
  ]
];

/** Table B, read as [lower arm - 1][upper arm - 1][wrist - 1]. */
export const tableB: number[][][] = [
  [
    [1, 2, 2],
    [1, 2, 3],
    [3, 4, 5],
    [4, 5, 5],
    [6, 7, 8],
    [7, 8, 8]
  ],
  [
    [1, 2, 3],
    [2, 3, 4],
    [4, 5, 5],
    [5, 6, 7],
    [7, 8, 8],
    [8, 9, 9]
  ]
];

/** Table C, read as [score A - 1][score B - 1]. */
export const tableC: number[][] = [
  [1, 1, 1, 2, 3, 3, 4, 5, 6, 7, 7, 7],
  [1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 7, 8],
  [2, 3, 3, 3, 4, 5, 6, 7, 7, 8, 8, 8],
  [3, 4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9],
  [4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9, 9],
  [6, 6, 6, 7, 8, 8, 9, 9, 10, 10, 10, 10],
  [7, 7, 7, 8, 9, 9, 9, 10, 10, 11, 11, 11],
  [8, 8, 8, 9, 10, 10, 10, 10, 10, 11, 11, 11],
  [9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12],
  [10, 10, 10, 11, 11, 11, 11, 12, 12, 12, 12, 12],
  [11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12],
  [12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12]
];

/** One REBA input: its score, or null when unanswered, and the least it can be. */
export interface RebaInput {
  id: string;
  system: string;
  label: string;
  score: number | null;
  least: number;
}

/** A recorded regional score, or null when it is blank or outside the published range. */
function regionalScore(value: number | null, max: number): number | null {
  return value !== null && Number.isInteger(value) && value >= 1 && value <= max ? value : null;
}

/** Load score: under 5 kg 0, 5 to 10 kg 1, over 10 kg 2. No handling means no load. */
function loadScore(data: AssessmentData): number | null {
  const m = data.manualHandling;
  if (m.loadWeightKg !== null) {
    if (m.loadWeightKg > 10) return 2;
    return m.loadWeightKg >= 5 ? 1 : 0;
  }
  return m.liftingFrequency === 'none' && m.pushPullForces === 'none' ? 0 : null;
}

/** One point for yes, none for no, null when unanswered. */
function yesNoScore(value: string): number | null {
  if (value === 'yes') return 1;
  return value === 'no' ? 0 : null;
}

const couplingScores: Record<string, number> = { good: 0, fair: 1, poor: 2, unacceptable: 3 };

/** The least neck score that the recorded neck angle allows. */
function leastNeck(angle: string): number {
  return ['flexed-20-plus', 'extended', 'twisted'].includes(angle) ? 2 : 1;
}

/** The least trunk score that the recorded trunk angle allows. */
function leastTrunk(angle: string): number {
  if (angle === 'flexed-60-plus') return 4;
  if (angle === 'flexed-20-60') return 3;
  return ['flexed-0-20', 'twisted'].includes(angle) ? 2 : 1;
}

/** The least wrist score that the recorded wrist position allows. */
function leastWrist(position: string): number {
  return ['ulnar-deviated', 'radial-deviated'].includes(position) ? 2 : 1;
}

/** Every input the published method needs, in worksheet order. */
export function rebaInputs(data: AssessmentData): RebaInput[] {
  const p = data.postureAssessment;
  const r = data.repetitiveTasks;
  const m = data.manualHandling;
  return [
    {
      id: 'REBA-NECK',
      system: 'Neck',
      label: 'Neck score',
      score: regionalScore(p.neckScore, 3),
      least: leastNeck(p.neckAngle)
    },
    {
      id: 'REBA-TRUNK',
      system: 'Trunk',
      label: 'Trunk score',
      score: regionalScore(p.trunkScore, 5),
      least: leastTrunk(p.trunkAngle)
    },
    {
      id: 'REBA-LEGS',
      system: 'Legs',
      label: 'Leg score',
      score: regionalScore(p.legScore, 4),
      least: 1
    },
    {
      id: 'REBA-LOAD',
      system: 'Load',
      label: 'Load weight',
      score: loadScore(data),
      least: 0
    },
    {
      id: 'REBA-SHOCK',
      system: 'Load',
      label: 'Shock or rapid build-up of force',
      score: yesNoScore(m.shockForce),
      least: 0
    },
    {
      id: 'REBA-UPPER-ARM',
      system: 'Upper arm',
      label: 'Upper arm score',
      score: regionalScore(p.upperArmScore, 6),
      least: 1
    },
    {
      id: 'REBA-LOWER-ARM',
      system: 'Lower arm',
      label: 'Lower arm score',
      score: regionalScore(p.lowerArmScore, 2),
      least: 1
    },
    {
      id: 'REBA-WRIST',
      system: 'Wrist',
      label: 'Wrist score',
      score: regionalScore(p.wristScore, 3),
      least: leastWrist(p.wristDeviation)
    },
    {
      id: 'REBA-COUPLING',
      system: 'Coupling',
      label: 'Coupling (grip)',
      score: couplingScores[m.couplingQuality] ?? null,
      least: 0
    },
    {
      id: 'REBA-STATIC',
      system: 'Activity',
      label: 'Posture held for longer than 1 minute',
      score: yesNoScore(r.staticPosture),
      least: 0
    },
    {
      id: 'REBA-REPEATED',
      system: 'Activity',
      label: 'Small-range actions repeated more than 4 times a minute',
      score: yesNoScore(r.repeatedSmallMovements),
      least: 0
    },
    {
      id: 'REBA-RAPID',
      system: 'Activity',
      label: 'Rapid large changes in posture, or an unstable base',
      score: yesNoScore(r.rapidPostureChange),
      least: 0
    }
  ];
}
