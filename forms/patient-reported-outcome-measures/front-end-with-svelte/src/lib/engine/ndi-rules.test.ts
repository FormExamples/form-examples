import { describe, expect, it } from 'vitest';
import { computeNdi, NDI_FIELDS, ndiBandLabel } from './ndi-rules';
import type { NdiResponse } from './types';

function emptyNdi(): NdiResponse {
  return {
    painIntensity: null,
    personalCare: null,
    lifting: null,
    reading: null,
    headache: null,
    concentration: null,
    work: null,
    driving: null,
    sleeping: null,
    recreation: null
  };
}

/** All ten sections answered, adding up to `total`. */
function withRawScore(total: number): NdiResponse {
  let left = total;
  const entries = NDI_FIELDS.map((field) => {
    const value = Math.min(5, left);
    left -= value;
    return [field, value] as const;
  });
  return Object.fromEntries(entries) as unknown as NdiResponse;
}

describe('computeNdi', () => {
  it('scores 100% / complete disability when every section is answered 5', () => {
    const data: NdiResponse = {
      painIntensity: 5,
      personalCare: 5,
      lifting: 5,
      reading: 5,
      headache: 5,
      concentration: 5,
      work: 5,
      driving: 5,
      sleeping: 5,
      recreation: 5
    };
    const result = computeNdi(data);
    expect(result.rawScore).toBe(50);
    expect(result.answeredSections).toBe(10);
    expect(result.percentageScore).toBe(100);
    expect(result.band).toBe('complete');
  });

  it('scores 0% / no-disability when every section is answered 0', () => {
    const data: NdiResponse = {
      painIntensity: 0,
      personalCare: 0,
      lifting: 0,
      reading: 0,
      headache: 0,
      concentration: 0,
      work: 0,
      driving: 0,
      sleeping: 0,
      recreation: 0
    };
    const result = computeNdi(data);
    expect(result.rawScore).toBe(0);
    expect(result.answeredSections).toBe(10);
    expect(result.percentageScore).toBe(0);
    expect(result.band).toBe('no-disability');
  });

  it('scales the score when one or two sections are blank', () => {
    // Recreation blank: 16 of 45 = 35.6%, which is 17.8 of 50.
    const data = withRawScore(16);
    data.recreation = null;
    const result = computeNdi(data);
    expect(result.answeredSections).toBe(9);
    expect(result.percentageScore).toBeCloseTo(35.56, 2);
    expect(result.band).toBe('moderate');
    expect(result.provisional).toBe(false);
  });

  it('withholds the percentage when three or more sections are blank', () => {
    const data = emptyNdi();
    data.painIntensity = 1;
    data.personalCare = 1;
    const low = computeNdi(data);
    expect(low.percentageScore).toBeNull();
    expect(low.band).toBe('');
    expect(ndiBandLabel(low)).toBe('Incomplete');

    // 12 points from three sections is already mild, whatever the rest say.
    data.painIntensity = 4;
    data.personalCare = 4;
    data.lifting = 4;
    const raised = computeNdi(data);
    expect(raised.percentageScore).toBeNull();
    expect(raised.band).toBe('mild');
    expect(ndiBandLabel(raised)).toBe('At least: Mild disability');
  });

  it('returns a null percentage and empty band when nothing is answered', () => {
    const result = computeNdi(emptyNdi());
    expect(result.rawScore).toBe(0);
    expect(result.answeredSections).toBe(0);
    expect(result.percentageScore).toBeNull();
    expect(result.band).toBe('');
  });

  // Bands published by Vernon and Mior for the 0-50 score.
  it.each([
    [4, 'no-disability'],
    [5, 'mild'],
    [14, 'mild'],
    [15, 'moderate'],
    [18, 'moderate'],
    [24, 'moderate'],
    [25, 'severe'],
    [34, 'severe'],
    [35, 'complete']
  ])('puts a raw score of %i of 50 in the %s band', (raw, band) => {
    const result = computeNdi(withRawScore(raw));
    expect(result.rawScore).toBe(raw);
    expect(result.percentageScore).toBeCloseTo(raw * 2, 9);
    expect(result.band).toBe(band);
  });
});
