// Flagged-issue detection (red flags). Independent of the interpretation band,
// this module raises clinician-facing safety flags per spec §5:
//
//   - Self-harm risk (URGENT)      — item 10 score > 0; overrides every band
//   - Likely depression (HIGH)     — minimumScore >= 13
//   - Possible depression (MEDIUM) — minimumScore 10-12 (sensitive threshold)
//   - Self-harm unanswered (HIGH)  — item 10 blank
//   - Elevated anxiety (LOW)       — anxiety subscale (items 3, 4, 5) >= 4
//   - Incomplete assessment (LOW)  — any of the ten item responses missing
//
// The self-harm flag is mandatory and urgent whenever item 10 > 0, regardless
// of the total score. Rows here mirror the
// `edinburgh_postnatal_depression_scale_grade_flag` SQL table
// (flag_id, category, priority, description, suggested_action).

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FlaggedIssue} FlaggedIssue
 */

/**
 * @param {AssessmentData} data
 * @param {{ itemScores: (number|null)[], minimumScore: number,
 *           item10Score: (number|null) }} grade
 * @returns {FlaggedIssue[]}
 */
function detectFlaggedIssues(data, grade) {
  /** @type {FlaggedIssue[]} */
  const flags = [];

  const { minimumScore, itemScores, item10Score } = grade;
  const missing = itemScores.flatMap((score, i) => (score === null ? [String(i + 1)] : []));
  const atLeast = missing.length > 0 ? 'at least ' : '';

  // ─── Self-harm risk (URGENT) — overrides everything ─────────
  if (item10Score !== null && item10Score > 0) {
    flags.push({
      id: 'F-SELF-HARM-URGENT-001',
      category: 'self-harm-urgent',
      priority: 'urgent',
      description:
        `Item 10 (thoughts of self-harm) is positive (score ${item10Score} of 3) — ` +
        'any response other than "Never" is a mandatory red flag, regardless of the total score',
      suggestedAction:
        'Perform an immediate suicide / self-harm risk assessment and take appropriate safeguarding action; do not leave the person alone if acute risk is identified. Escalate per local perinatal mental-health and safeguarding pathways.'
    });
  }

  // ─── Self-harm item unanswered (HIGH) ───────────────────────
  if (item10Score === null) {
    flags.push({
      id: 'F-SELF-HARM-UNANSWERED-001',
      category: 'incomplete',
      priority: 'high',
      description:
        'Item 10 (thoughts of self-harm) is unanswered — the self-harm risk is not known, whatever the total score',
      suggestedAction: 'Ask item 10 now, in person, before the contact ends.'
    });
  }

  // ─── Likely depression (HIGH) ───────────────────────────────
  if (minimumScore >= 13) {
    flags.push({
      id: 'F-LIKELY-DEPRESSION-001',
      category: 'likely-depression',
      priority: 'high',
      description:
        `Total EPDS score ${atLeast}${minimumScore} of 30 is at or above the specific threshold (>= 13) — likely depressive illness`,
      suggestedAction:
        'Arrange assessment by an appropriately qualified clinician and refer per the local perinatal mental-health pathway. This is a screen, not a diagnosis.'
    });
  }

  // ─── Possible depression (MEDIUM) ───────────────────────────
  // Fires in the sensitive band only (10-12); the likely flag covers >= 13.
  if (minimumScore >= 10 && minimumScore < 13) {
    flags.push({
      id: 'F-POSSIBLE-DEPRESSION-001',
      category: 'possible-depression',
      priority: 'medium',
      description:
        `Total EPDS score ${atLeast}${minimumScore} of 30 is at or above the sensitive threshold (>= 10) — possible depression`,
      suggestedAction:
        'Arrange further assessment / clinical review and repeat the EPDS in 2-4 weeks, or refer per the local pathway.'
    });
  }

  // ─── Elevated anxiety subscale (LOW) ────────────────────────
  const anxietyItems = itemScores.slice(2, 5);
  const anxietyMinimum = anxietyItems.reduce((sum, score) => sum + (score ?? 0), 0);
  if (anxietyMinimum >= 4) {
    flags.push({
      id: 'F-ELEVATED-ANXIETY-001',
      category: 'elevated-anxiety',
      priority: 'low',
      description:
        `Anxiety subscale (items 3, 4, 5) scored ${anxietyItems.includes(null) ? 'at least ' : ''}${anxietyMinimum} of 9 (EPDS-3A >= 4) — features of perinatal anxiety`,
      suggestedAction:
        'Consider perinatal anxiety alongside the depression screen when planning assessment and support.'
    });
  }

  // ─── Incomplete assessment (LOW) ────────────────────────────
  if (missing.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-ASSESSMENT-001',
      category: 'incomplete',
      priority: 'low',
      description:
        `Missing response(s) for item(s): ${missing.join(', ')} — no total or lower-likelihood band is given until every item is answered`,
      suggestedAction:
        'Re-administer the missing item(s) and re-score. Review item 10 in every case, regardless of the total.'
    });
  }

  // Sort: urgent > high > medium > low.
  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectFlaggedIssues };
