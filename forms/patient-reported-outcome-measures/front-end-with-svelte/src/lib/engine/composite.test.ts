import { describe, expect, it } from 'vitest';
import { computeAllScores } from './composite';
import { createEmptyAssessment } from './factory';

describe('computeAllScores on an incomplete battery', () => {
  it('gives a blank form no band, no total and one flag for each instrument', () => {
    const result = computeAllScores(createEmptyAssessment());
    expect(result.ndi.band).toBe('');
    expect(result.ndi.percentageScore).toBeNull();
    expect(result.mjoa.band).toBe('');
    expect(result.mjoa.totalScore).toBeNull();
    expect(result.eq5d.ukIndexValue).toBeNull();
    expect(result.sf36.pcsApprox).toBeNull();
    expect(result.flaggedIssues.map((f) => f.id)).toEqual([
      'SF36-INCOMPLETE',
      'NDI-INCOMPLETE',
      'MJOA-INCOMPLETE',
      'EQ5D-INCOMPLETE'
    ]);
  });

  it('does not count the two items that no score uses', () => {
    const data = createEmptyAssessment();
    data.sf36 = Object.fromEntries(Object.keys(data.sf36).map((k) => [k, 1])) as never;
    data.sf36.healthChangeVsYearAgo = null;
    data.ndi = Object.fromEntries(Object.keys(data.ndi).map((k) => [k, 0])) as never;
    data.mjoa = Object.fromEntries(Object.keys(data.mjoa).map((k) => [k, 2])) as never;
    data.eq5d = {
      mobility: 1,
      selfCare: 1,
      usualActivities: 1,
      painDiscomfort: 1,
      anxietyDepression: 1,
      vasScore: null
    };
    expect(computeAllScores(data).flaggedIssues).toEqual([]);
  });
});
