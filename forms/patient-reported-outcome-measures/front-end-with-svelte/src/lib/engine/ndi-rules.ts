// Neck Disability Index (NDI) scoring — Vernon H, Mior S. The Neck
// Disability Index: a study of reliability and validity. J Manipulative
// Physiol Ther. 1991;14(7):409-15. See ../../../spec/index.md §2.
//
// Direct TypeScript port of
// ../../../front-end-with-html/js/ndi-rules.js — byte-for-byte
// equivalent logic. Do not re-derive; keep in lock-step with that file.

import type { NdiBand, NdiResponse, NdiResult } from './types';

/** Every NDI field shares the same 0-5-or-null value type. */
type NdiValue = NdiResponse[keyof NdiResponse];

export const NDI_FIELDS: Array<keyof NdiResponse> = [
  'painIntensity',
  'personalCare',
  'lifting',
  'reading',
  'headache',
  'concentration',
  'work',
  'driving',
  'sleeping',
  'recreation'
];

/** The published method accepts at most this many unanswered sections. */
export const NDI_MAX_UNANSWERED = 2;

const BAND_LABEL: Record<Exclude<NdiBand, ''>, string> = {
  'no-disability': 'No disability',
  mild: 'Mild disability',
  moderate: 'Moderate disability',
  severe: 'Severe disability',
  complete: 'Complete disability'
};

/** The published bands, which are cut on the 0-50 score and not on the percentage. */
function bandForScore(score: number): NdiBand {
  if (score < 5) return 'no-disability';
  if (score < 15) return 'mild';
  if (score < 25) return 'moderate';
  if (score < 35) return 'severe';
  return 'complete';
}

/**
 * One or two unanswered sections are allowed: the score is scaled to 50. With
 * more missing there is no percentage, and a band appears only when the answers
 * already reach mild disability; it is then the least it can be (provisional).
 */
export function computeNdi(data: NdiResponse): NdiResult {
  const answered = NDI_FIELDS.map((f) => data[f]).filter(
    (v): v is Exclude<NdiValue, null | undefined> => v !== null && v !== undefined
  );

  const rawScore = (answered as number[]).reduce((a, b) => a + b, 0);
  const answeredSections = answered.length;

  if (NDI_FIELDS.length - answeredSections > NDI_MAX_UNANSWERED) {
    const least = bandForScore(rawScore);
    const provisional = least !== 'no-disability';
    return {
      rawScore,
      answeredSections,
      percentageScore: null,
      band: provisional ? least : '',
      provisional
    };
  }

  const percentageScore = (rawScore / (5 * answeredSections)) * 100;
  return {
    rawScore,
    answeredSections,
    percentageScore,
    band: bandForScore(percentageScore / 2),
    provisional: false
  };
}

/** Display text for an NDI result's band. */
export function ndiBandLabel(ndi: Pick<NdiResult, 'band' | 'provisional'>): string {
  if (!ndi.band) return 'Incomplete';
  return (ndi.provisional ? 'At least: ' : '') + BAND_LABEL[ndi.band];
}
