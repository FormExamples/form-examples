// Flagged-issue detection (red flags). Independent of the total 4AT score
// (which the grader produces), this module raises clinician-facing safety flags
// per spec §5:
//
//   - Possible delirium (high)             — minimumScore >= 4
//   - Abnormal alertness (high)            — item 1 clearly abnormal
//   - Acute change present (high)          — item 4 positive
//   - Possible cognitive impairment (med)  — minimumScore in 1-3
//   - Incomplete acute-change info (med)   — item 4 blank below 4 points, or its
//                                            source unreliable at 0 points
//   - Unanswered items 1-3 (med)           — names each one
//
// Rows here mirror the `four_a_test_for_delirium_grade_flag` SQL table
// (flag_id, category, priority, description, suggested_action).

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FlaggedIssue} FlaggedIssue
 */

/**
 * @param {AssessmentData} data
 * @param {number} minimumScore  - points from the answered items (the total when complete)
 * @returns {FlaggedIssue[]}
 */
function detectFlaggedIssues(data, minimumScore) {
  /** @type {FlaggedIssue[]} */
  const flags = [];

  const alertness = data.item1.alertness;
  const acuteChange = data.item4.acuteChange;
  const acuteChangeSource = data.item4.acuteChangeSource;

  // Item 4 has its own flag below.
  const missing = [
    data.item1.alertness === '' && '1 alertness',
    data.item2.amt4 === '' && '2 AMT4',
    data.item3.attentionMonths === '' && '3 attention'
  ].filter(Boolean);
  const atLeast = missing.length > 0 || acuteChange === '' ? 'at least ' : '';

  // ─── Possible delirium (HIGH) ───────────────────────────────
  if (minimumScore >= 4) {
    flags.push({
      id: 'F-POSSIBLE-DELIRIUM-001',
      category: 'possible-delirium',
      priority: 'high',
      description: `Total 4AT score ${atLeast}${minimumScore} of 12 (4 or more) — delirium is possible, with or without cognitive impairment`,
      suggestedAction:
        'Undertake a full clinical assessment against DSM-5 / ICD-10 delirium criteria, search for precipitants, and instigate delirium management per local policy.'
    });
  }

  // ─── Abnormal alertness (HIGH) ──────────────────────────────
  if (alertness === 'abnormal') {
    flags.push({
      id: 'F-ABNORMAL-ALERTNESS-001',
      category: 'abnormal-alertness',
      priority: 'high',
      description: 'Item 1 alertness clearly abnormal — markedly drowsy or agitated / hyperactive',
      suggestedAction:
        'Obtain an urgent clinical review regardless of the total score; assess airway, consciousness, and reversible causes.'
    });
  }

  // ─── Acute change present (HIGH) ────────────────────────────
  if (acuteChange === 'yes') {
    flags.push({
      id: 'F-ACUTE-CHANGE-PRESENT-001',
      category: 'acute-change-present',
      priority: 'high',
      description: 'Item 4 positive — acute change or fluctuating course in alertness, cognition, or other mental function',
      suggestedAction:
        'Treat as a strong pointer to delirium; corroborate with collateral history and review the timeline of onset and fluctuation.'
    });
  }

  // ─── Possible cognitive impairment (MEDIUM) ─────────────────
  if (minimumScore >= 1 && minimumScore <= 3) {
    flags.push({
      id: 'F-POSSIBLE-COGNITIVE-IMPAIRMENT-001',
      category: 'possible-cognitive-impairment',
      priority: 'medium',
      description: `Total 4AT score ${atLeast}${minimumScore} of 12 (1-3) — possible cognitive impairment`,
      suggestedAction:
        'Arrange further cognitive assessment and obtain a collateral history to distinguish delirium from established cognitive impairment.'
    });
  }

  // ─── Incomplete acute-change information (MEDIUM) ────────────
  const unreliable = acuteChangeSource === '' || acuteChangeSource === 'none';
  if ((acuteChange === '' && minimumScore < 4) || (minimumScore === 0 && unreliable)) {
    flags.push({
      id: 'F-INCOMPLETE-ACUTE-CHANGE-001',
      category: 'incomplete-acute-change',
      priority: 'medium',
      description: 'Item 4 acute-change information could not be reliably established — delirium is not excluded',
      suggestedAction:
        'Seek collateral history from family, carers, or records and re-score item 4 before ruling out delirium.'
    });
  }

  // ─── Unanswered items 1-3 (MEDIUM) ──────────────────────────
  if (missing.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-ASSESSMENT-001',
      category: 'other',
      priority: 'medium',
      description: `Unanswered item(s): ${missing.join(', ')} — no total is given, and delirium is not ruled out, until every item is answered`,
      suggestedAction:
        'Complete the missing item(s). Score AMT4 and attention as untestable (2 points each) when the patient is too drowsy or unwell to try.'
    });
  }

  // Sort: high > medium > low.
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectFlaggedIssues };
