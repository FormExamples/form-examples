import type {
  AssessmentData,
  Band,
  FiredSign,
  GradedTimepoint,
  GradingResult,
  Timepoint,
  Trend
} from './types';
import { apgarRules, signPoints } from './apgar-rules';
import { detectFlaggedIssues } from './flagged-issues';

/** Band for a per-timepoint total (0-10). */
export function bandForTotal(total: number): Band {
  return total >= 7 ? 'reassuring' : total >= 4 ? 'moderately-low' : 'low';
}

/**
 * Grade a single timepoint. Each missing sign is worth 0, 1 or 2, so the total
 * is null until all five are answered. A band still stands if the highest
 * possible total is below 7, because no answer could then make it reassuring.
 */
export function gradeTimepoint(t: Timepoint): GradedTimepoint {
  const missingSigns = apgarRules.filter((r) => t[r.sign] === '').map((r) => r.sign);
  const sum = apgarRules.reduce((acc, rule) => acc + rule.score(t), 0);
  const maxTotal = sum + 2 * missingSigns.length;
  const complete = missingSigns.length === 0;
  return {
    timepointMinutes: t.timepointMinutes,
    total: complete ? sum : null,
    maxTotal,
    band: complete || maxTotal < 7 ? bandForTotal(maxTotal) : '',
    answeredCount: apgarRules.length - missingSigns.length,
    missingSigns,
    scored: missingSigns.length < apgarRules.length
  };
}

/** Sort graded timepoints by minutes after birth (nulls last). */
function byMinutes(a: GradedTimepoint, b: GradedTimepoint): number {
  const am = a.timepointMinutes == null ? Infinity : a.timepointMinutes;
  const bm = b.timepointMinutes == null ? Infinity : b.timepointMinutes;
  return am - bm;
}

/**
 * Collect the signs that scored below 2 (contributing to a reduced total) at
 * each scored timepoint. These are the "fired" signs surfaced in the report.
 */
export function evaluateFiredSigns(data: AssessmentData): FiredSign[] {
  const fired: FiredSign[] = [];
  for (const t of data.timepoints) {
    const anyAnswered = apgarRules.some((r) => t[r.sign] !== '');
    if (!anyAnswered) continue;
    for (const rule of apgarRules) {
      const raw = t[rule.sign];
      if (raw === '') continue;
      const points = signPoints(raw);
      if (points < 2) {
        fired.push({
          id: rule.id,
          timepointMinutes: t.timepointMinutes,
          sign: rule.sign,
          points,
          category: rule.category,
          description: rule.description
        });
      }
    }
  }
  return fired;
}

/** Trend across the last two scored timepoints; both totals must be complete. */
export function trendFor(scored: GradedTimepoint[]): Trend {
  if (scored.length < 2) return 'insufficient';
  const latest = scored[scored.length - 1].total;
  const previous = scored[scored.length - 2].total;
  if (latest === null || previous === null) return 'insufficient';
  return latest > previous ? 'improving' : latest < previous ? 'falling' : 'static';
}

/**
 * Pure function: compute the full Apgar grade for the supplied assessment data.
 *
 * Algorithm (spec §4):
 *   total(t) = appearance + pulse + grimace + activity + respiration        // 0..10
 *   band(t)  = total >= 7 ? 'reassuring' : total >= 4 ? 'moderately-low' : 'low'
 *   trend    = < 2 scored timepoints -> 'insufficient'
 *            | latest > previous     -> 'improving'
 *            | latest < previous     -> 'falling'
 *            | otherwise             -> 'static'
 *
 * A total needs all five signs. The summary takes the lowest total or highest
 * possible total; a reassuring summary is withheld while any sign is missing.
 */
export function calculateApgarGrade(data: AssessmentData): GradingResult {
  const timepoints = (data.timepoints || []).map(gradeTimepoint);

  const scored = timepoints
    .filter((g) => g.scored)
    .slice()
    .sort(byMinutes);
  const trend = trendFor(scored);
  const firedSigns = evaluateFiredSigns(data);
  const flaggedIssues = detectFlaggedIssues(data, timepoints);

  const complete = timepoints.length > 0 && timepoints.every((g) => g.total !== null);
  const known = timepoints.filter((g) => g.band !== '').map((g) => g.maxTotal);
  const lowest = known.length > 0 ? Math.min(...known) : null;
  const lowestTotal = lowest !== null && (complete || lowest < 7) ? lowest : null;

  return {
    timepoints,
    lowestTotal,
    summaryBand: lowestTotal === null ? '' : bandForTotal(lowestTotal),
    complete,
    trend,
    firedSigns,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}
