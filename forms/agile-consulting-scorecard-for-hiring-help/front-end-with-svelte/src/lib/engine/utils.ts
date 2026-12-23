import type {
  AgileConsultingScorecardAssessment,
  Answer,
  Band,
  GradeResult,
  ItemAnswerGrade,
  Recommendation
} from './types.js';

// Map a yes/no/unanswered answer to its 0/1 score contribution.
export function answerToPoints(answer: Answer): 0 | 1 {
  return answer === true ? 1 : 0;
}

export function answerToGrade(answer: Answer): ItemAnswerGrade {
  if (answer === true) return 'yes';
  if (answer === false) return 'no';
  return 'unanswered';
}

// Total score → readiness band, per seed.md:
//   0–4   → low
//   5     → borderline (treated as low; called out explicitly because the
//          seed leaves 5 outside its bands)
//   6–10  → medium
//   11–16 → high
export function totalToBand(total: number): Band {
  if (total <= 4) return 'low';
  if (total === 5) return 'borderline';
  if (total <= 10) return 'medium';
  return 'high';
}

/**
 * The band that the answers support. A blank item may turn out to be a "yes", so
 * the best band still possible is the honest one: withheld when that is "high",
 * and an upper limit when it is lower but not settled.
 */
export function settleBand(
  total: number,
  unanswered: number
): { band: Band; provisional: boolean } {
  const band = totalToBand(total);
  const best = totalToBand(total + unanswered);
  if (best === band) return { band, provisional: false };
  return best === 'high' ? { band: '', provisional: false } : { band: best, provisional: true };
}

/** `hasGaps`: a readiness flag is raised, so the engagement starts there. */
export function bandToRecommendation(band: Band, hasGaps: boolean): Recommendation {
  switch (band) {
    case 'low':
      return 'do-not-hire-yet';
    case 'borderline':
    case 'medium':
      return 'do-homework-first';
    case 'high':
      return hasGaps ? 'hire-with-focus-areas' : 'trial-engagement';
    default:
      return '';
  }
}

/** Up to eight names, then "and N more". */
export function listItems(items: string[]): string {
  if (items.length <= 8) return items.join(', ');
  return `${items.slice(0, 8).join(', ')} and ${items.length - 8} more`;
}

/** The sponsor's band when it has a reason and a signature, else the computed one. */
export function finalBand(data: AgileConsultingScorecardAssessment, grade: GradeResult): Band {
  const { override, overrideReason, signedBy } = data.signoff;
  const valid = override !== '' && overrideReason.trim() !== '' && signedBy.trim() !== '';
  return valid ? override : grade.computedBand;
}

export function clampInt(value: number | null, min: number, max: number): number | null {
  if (value === null || Number.isNaN(value)) return null;
  if (value < min) return min;
  if (value > max) return max;
  return Math.trunc(value);
}

// Short label for a readiness band (dashboard cells).
export function bandShortLabel(band: Band): string {
  return band === '' ? 'Incomplete' : band.charAt(0).toUpperCase() + band.slice(1);
}

// The band as shown: "Incomplete", "At best medium" or "Medium".
export function bandText(band: Band, provisional: boolean): string {
  return provisional ? `At best ${band}` : bandShortLabel(band);
}

// The score as shown: a minimum while items are blank.
export function scoreText(scoreTotal: number, missingItems: string[]): string {
  return missingItems.length === 0 ? String(scoreTotal) : `At least ${scoreTotal}`;
}

// Lily-token utility classes (bg / text / border triple) for a readiness band.
// low → error, borderline → warning, medium → info, high → success.
export function bandColor(band: Band): string {
  switch (band) {
    case 'low':
      return 'bg-error text-error-content border-error';
    case 'borderline':
      return 'bg-warning text-warning-content border-warning';
    case 'medium':
      return 'bg-info text-info-content border-info';
    case 'high':
      return 'bg-success text-success-content border-success';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

// Human-readable copy for the readiness recommendation.
export function recommendationCopy(band: Band, recommendation: Recommendation): string {
  if (recommendation === 'hire-with-focus-areas') {
    return 'Likely ready, with gaps — trial an engagement that starts with the flagged areas; review in ~3 months.';
  }
  switch (band) {
    case 'low':
      return "Don't hire agile help yet — focus on internal operations first.";
    case 'borderline':
      return 'Borderline — do your agile homework first; revisit in ~3 months.';
    case 'medium':
      return 'Do your agile homework first; revisit the scorecard in ~3 months.';
    case 'high':
      return 'Likely ready — trial an engagement and review in ~3 months.';
    default:
      return 'No recommendation yet — answer the remaining items first.';
  }
}
