import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gradeScorecard } from './score-grader';
import type { AgileConsultingScorecardAssessment, GradeResult } from './types';

// The golden sample. bin/test-engine-parity compares this engine with the vanilla
// JavaScript one. When a rule changes on purpose, update sample-grade.json by hand.
const SAMPLES_DIR = resolve(__dirname, '../../../../samples');

describe('engine parity — golden samples', () => {
  it('matches sample-grade.json on sample-assessment.json', () => {
    const assessment: AgileConsultingScorecardAssessment = JSON.parse(
      readFileSync(resolve(SAMPLES_DIR, 'sample-assessment.json'), 'utf8')
    );
    const expected: GradeResult = JSON.parse(
      readFileSync(resolve(SAMPLES_DIR, 'sample-grade.json'), 'utf8')
    );
    const actual = gradeScorecard(assessment);
    expect(actual).toEqual(expected);
  });
});
