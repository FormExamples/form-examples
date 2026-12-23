import type { AssessmentData, FlaggedIssue, GradedTimepoint } from './types';
import { timepointTotalText } from './result-text';

/** Format a timepoint's minutes for display, e.g. "5 minutes". */
function tpLabel(minutes: number | null): string {
  if (minutes == null) return 'an unrecorded time';
  return minutes === 1 ? '1 minute' : `${minutes} minutes`;
}

/**
 * Detect clinician-facing safety flags (red flags), independent of the
 * per-timepoint totals the grader produces (spec §5):
 *
 *   - Resuscitation required (high)  — any timepoint total <= 3, or no pulse or
 *                                      no respiration while signs are missing
 *   - Continue scoring (high)        — 5-minute total < 7
 *   - Falling trend (high)           — a later total below an earlier total
 *   - Support and stimulation (med)  — any scored timepoint total 4-6
 *   - Missing 10-minute score (med)  — 5-minute total < 7 but no >= 10-min score
 *   - Incomplete assessment (low)    — any of the five signs missing at any
 *                                      timepoint
 *
 * With signs missing, a total counts as low only if the highest possible total is.
 *
 * Rows mirror the `apgar_score_grade_flag` SQL table (flag_id, category,
 * priority, description, suggested_action).
 */
export function detectFlaggedIssues(
  data: AssessmentData,
  gradedTimepoints: GradedTimepoint[]
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];

  const scored = (gradedTimepoints || [])
    .filter((g) => g.scored)
    .slice()
    .sort((a, b) => {
      const am = a.timepointMinutes == null ? Infinity : a.timepointMinutes;
      const bm = b.timepointMinutes == null ? Infinity : b.timepointMinutes;
      return am - bm;
    });

  const fiveMinute = scored.find((g) => g.timepointMinutes === 5);
  const hasTenPlus = scored.some((g) => g.timepointMinutes != null && g.timepointMinutes >= 10);

  // ─── Resuscitation required (HIGH) ──────────────────────────
  const resuscitate =
    'Commence active resuscitation per the newborn-life-support algorithm and obtain senior / neonatal support immediately.';
  const severe = scored.filter((g) => g.maxTotal <= 3);
  // An absent pulse or breathing must not wait for the other signs.
  const absent = data.timepoints.find(
    (t, i) => gradedTimepoints[i].total === null && (t.pulse === '0' || t.respiration === '0')
  );
  if (severe.length > 0) {
    const worst = severe.reduce((a, b) => (b.maxTotal < a.maxTotal ? b : a));
    flags.push({
      id: 'F-RESUSCITATION-REQUIRED-001',
      category: 'resuscitation-needed',
      priority: 'high',
      description: `Apgar total ${timepointTotalText(worst)} at ${tpLabel(worst.timepointMinutes)} — the newborn is severely depressed (0-3, low band)`,
      suggestedAction: resuscitate
    });
  } else if (absent) {
    flags.push({
      id: 'F-RESUSCITATION-REQUIRED-001',
      category: 'resuscitation-needed',
      priority: 'high',
      description: `${absent.pulse === '0' ? 'Pulse' : 'Respiration'} recorded as absent at ${tpLabel(absent.timepointMinutes)}, although the total is not complete`,
      suggestedAction: resuscitate
    });
  }

  // ─── Continue scoring (HIGH) ────────────────────────────────
  if (fiveMinute && fiveMinute.maxTotal < 7) {
    flags.push({
      id: 'F-CONTINUE-SCORING-001',
      category: 'continue-scoring',
      priority: 'high',
      description: `5-minute Apgar total ${timepointTotalText(fiveMinute)} is below 7 — the newborn has not yet adapted`,
      suggestedAction:
        'Repeat scoring at 10 minutes and every 5 minutes thereafter, up to 20 minutes, while the total is below 7.'
    });
  }

  // ─── Falling trend (HIGH) ───────────────────────────────────
  // The largest fall from an earlier total to a later one. Complete totals only.
  const totals = scored.filter((g) => g.total !== null);
  let fall: { from: GradedTimepoint; to: GradedTimepoint; size: number } | null = null;
  for (const [i, to] of totals.entries()) {
    for (const from of totals.slice(0, i)) {
      const size = (from.total ?? 0) - (to.total ?? 0);
      if (size > (fall?.size ?? 0)) fall = { from, to, size };
    }
  }
  if (fall) {
    flags.push({
      id: 'F-FALLING-TREND-001',
      category: 'falling-trend',
      priority: 'high',
      description: `Apgar total fell from ${fall.from.total} at ${tpLabel(fall.from.timepointMinutes)} to ${fall.to.total} at ${tpLabel(fall.to.timepointMinutes)} — the newborn deteriorated`,
      suggestedAction:
        'Escalate: reassess airway, breathing, and circulation, provide active support, and obtain senior / neonatal review.'
    });
  }

  // ─── Support and stimulation (MEDIUM) ───────────────────────
  const moderate = scored.filter((g) => g.maxTotal >= 4 && g.maxTotal <= 6);
  if (moderate.length > 0) {
    const g = moderate[moderate.length - 1];
    flags.push({
      id: 'F-SUPPORT-AND-STIMULATION-001',
      category: 'support-and-stimulation',
      priority: 'medium',
      description: `Apgar total ${timepointTotalText(g)} at ${tpLabel(g.timepointMinutes)} is moderately low (4-6)${g.total === null ? ' or lower' : ''}`,
      suggestedAction:
        'Provide support and stimulation (drying, warmth, airway positioning, tactile stimulation, oxygen as indicated) and reassess.'
    });
  }

  // ─── Missing 10-minute score (MEDIUM) ───────────────────────
  if (fiveMinute && fiveMinute.maxTotal < 7 && !hasTenPlus) {
    flags.push({
      id: 'F-MISSING-TEN-MINUTE-SCORE-001',
      category: 'missing-ten-minute-score',
      priority: 'medium',
      description:
        'The 5-minute total is below 7 but no 10-minute (or later) timepoint has been scored',
      suggestedAction:
        'Add and complete the required 10-minute timepoint (and further scores every 5 minutes, up to 20 minutes, while the total is below 7).'
    });
  }

  // ─── Incomplete assessment (LOW) ────────────────────────────
  const incomplete = (gradedTimepoints || []).filter((g) => g.missingSigns.length > 0);
  if (incomplete.length > 0) {
    const labels = incomplete
      .map(
        (g) =>
          `${tpLabel(g.timepointMinutes)} (${g.scored ? g.missingSigns.join(', ') : 'all five signs'})`
      )
      .join('; ');
    flags.push({
      id: 'F-INCOMPLETE-ASSESSMENT-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Signs not recorded: ${labels} — a total needs all five signs`,
      suggestedAction:
        'Record every sign (Appearance, Pulse, Grimace, Activity, Respiration) at each timepoint and re-score.'
    });
  }

  // Sort: high > medium > low.
  const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}
