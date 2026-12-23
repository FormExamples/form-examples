import { describe, expect, it } from 'vitest';
import { emptyAssessment } from './factory.js';
import { detectAdditionalFlags } from './flagged-issues.js';
import { classifyScaledScore, gradeOET } from './oet-grader.js';
import { criterionRegistry } from './rules.js';
import type { AssessmentData } from './types.js';
import { gradeText } from './utils.js';

/** Every linguistic rating `ling` in both role-plays, every indicator `clin`. */
function rated(ling: number, clin: number): AssessmentData {
  const d = emptyAssessment();
  for (const c of criterionRegistry) {
    if (c.domain === 'linguistic') {
      d.linguisticRolePlay1[c.dataField] = ling;
      d.linguisticRolePlay2[c.dataField] = ling;
    } else {
      d.clinicalIndicators[c.dataField] = clin;
    }
  }
  return d;
}

const flagsOf = (d: AssessmentData) => detectAdditionalFlags(d, gradeOET(d));
const priorityOf = (d: AssessmentData, id: string) => flagsOf(d).find((f) => f.id === id)?.priority;

describe('grade bands', () => {
  it('maps scores to the published bands, a score between two taking the lower', () => {
    const cases: [number, string][] = [
      [500, 'A'],
      [450, 'A'],
      [449, 'B'],
      [350, 'B'],
      [349, 'C+'],
      [300, 'C+'],
      [299, 'C'],
      [200, 'C'],
      [199, 'D'],
      [100, 'D'],
      [99, 'E'],
      [0, 'E']
    ];
    for (const [score, grade] of cases) expect(classifyScaledScore(score)).toBe(grade);
  });
});

describe('gradeOET', () => {
  it('gives 500 and grade A for the highest rating everywhere', () => {
    const r = gradeOET(rated(6, 3));
    expect([r.linguisticTotal, r.clinicalTotal, r.rawTotal, r.scaledScore, r.grade]).toEqual([
      24,
      15,
      39,
      500,
      'A'
    ]);
  });

  it('gives grade B for the profile OET describes: mostly 5 of 6 and 2 of 3', () => {
    const r = gradeOET(rated(5, 2));
    expect([r.rawTotal, r.scaledScore, r.grade]).toEqual([30, 385, 'B']);
  });

  it('counts the mean of the two role-plays', () => {
    const d = rated(6, 3);
    d.linguisticRolePlay2.fluency = 3;
    const r = gradeOET(d);
    expect(r.linguisticTotal).toBe(22.5);
    expect(r.perCriterionScores.find((s) => s.id === 'LING-FLU')?.meanScore).toBe(4.5);
  });

  it('withholds the grade on a blank form instead of failing the candidate', () => {
    const r = gradeOET(emptyAssessment());
    expect([r.scaledScore, r.grade, r.provisional]).toEqual([null, '', false]);
    expect(r.missingItems).toHaveLength(13);
    expect(gradeText(r)).toBe('Incomplete');
  });

  it('does not let one role-play stand in for the other', () => {
    const d = rated(6, 3);
    d.linguisticRolePlay2.fluency = null;
    const r = gradeOET(d);
    expect([r.scaledScore, r.grade]).toEqual([null, '']);
    expect(r.missingItems).toEqual(['Fluency (role-play 2)']);
    expect(priorityOf(d, 'FLAG-INCOMPLETE-001')).toBe('medium');
  });

  it('shows a provisional grade when grade B is already out of reach', () => {
    const d = rated(2, 1);
    d.linguisticRolePlay2 = emptyAssessment().linguisticRolePlay2;
    const r = gradeOET(d);
    // At best (2 + 6) / 2 x 4 + 5 = 21 of 39, which is 269.
    expect([r.scaledScore, r.grade, r.provisional]).toEqual([null, 'C', true]);
    expect(gradeText(r)).toBe('Grade C or lower');
    expect(priorityOf(d, 'FLAG-GRADE-002')).toBe('high');
  });
});

describe('detectAdditionalFlags', () => {
  it('raises every grade below B as high', () => {
    expect(priorityOf(rated(5, 1), 'FLAG-GRADE-003')).toBe('high'); // 25 of 39 = 321, C+
    expect(priorityOf(rated(4, 1), 'FLAG-GRADE-002')).toBe('high'); // 21 of 39 = 269, C
    expect(priorityOf(rated(1, 0), 'FLAG-GRADE-001')).toBe('high'); // 4 of 39 = 51, E
    expect(flagsOf(rated(6, 3))).toEqual([]);
  });

  it('asks for a second examiner near the B boundary', () => {
    const d = rated(4, 2);
    d.clinicalIndicators.relationshipBuilding = 3;
    d.linguisticRolePlay1.intelligibility = 5; // 27.5 of 39 = 353
    expect(gradeOET(d).grade).toBe('B');
    expect(priorityOf(d, 'FLAG-GRADE-004')).toBe('medium');
  });

  it('treats missing information-gathering or information-giving as a safety concern', () => {
    const d = rated(6, 3);
    d.clinicalIndicators.informationGathering = 0;
    d.clinicalIndicators.informationGiving = 0;
    d.clinicalIndicators.providingStructure = 0;
    expect(priorityOf(d, 'FLAG-CLIN-informationGathering-0')).toBe('high');
    expect(priorityOf(d, 'FLAG-CLIN-informationGiving-0')).toBe('high');
    expect(priorityOf(d, 'FLAG-CLIN-providingStructure-0')).toBe('medium');
    d.rolePlay2.safetyCriticality = 'high';
    expect(priorityOf(d, 'FLAG-CLIN-providingStructure-0')).toBe('high');
  });

  it('raises low intelligibility before the other ratings are given', () => {
    const d = emptyAssessment();
    d.linguisticRolePlay1.intelligibility = 2;
    expect(priorityOf(d, 'FLAG-LING-INT-001')).toBe('high');
  });
});
