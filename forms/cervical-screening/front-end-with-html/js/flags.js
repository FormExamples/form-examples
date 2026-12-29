import { validAge, reviewReasons, conflictingResults, GRADED_CYTOLOGY, MAX_AGE, MIN_AGE } from './rules.js';

// Flagged-issue detection (safety flags). Independent of the result class
// (which the grader produces), this module raises clinician-facing safety flags
// per spec §5:
//
//   - Urgent colposcopy (high)              — HPV positive + high-grade cytology
//   - Symptomatic, refer regardless (high)  — symptomatic == 'yes' (NG12 pathway)
//   - Missing consent (high)                — consentGiven != 'yes'
//   - Inadequate sample (medium)            — sampleAdequacy == 'inadequate'
//   - HPV positive, cytology outstanding    — HPV positive + cytology not graded (medium)
//   - Patient overdue (medium)              — overdue == 'yes' or screenDueDate in the past
//   - Age outside eligible range (medium)   — age < 25 or age > 64
//   - Incomplete record (low)               — grade.status == 'incomplete'
//
// Rows here mirror the `cervical_screening_grade_flag` SQL table
// (flag_id, category, priority, description, suggested_action).

/**
 * @typedef {import('./types.js').ScreeningData} ScreeningData
 * @typedef {import('./types.js').GradingResult} GradingResult
 * @typedef {import('./types.js').FlaggedIssue} FlaggedIssue
 */

/** Is a date string strictly in the past (before today)? */
function isPast(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const due = new Date(dateStr);
  if (Number.isNaN(due.getTime()) || due.toISOString().slice(0, 10) !== dateStr) return false;
  const today = new Date();
  return due.getTime() < Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
}

/**
 * @param {ScreeningData} data
 * @param {{ resultClass: string, managementAction: string, status: string }} grade
 * @returns {FlaggedIssue[]}
 */
function detectFlaggedIssues(data, grade) {
  /** @type {FlaggedIssue[]} */
  const flags = [];

  const age = data.identification.age;
  const hpv = data.hpv.hpvResult;
  const cytology = data.cytology.cytologyGrade;

  // ─── Urgent colposcopy (HIGH) ───────────────────────────────
  if (hpv === 'positive' && cytology === 'high-grade') {
    flags.push({
      id: 'F-URGENT-COLPOSCOPY-001',
      category: 'urgent-colposcopy',
      priority: 'high',
      description:
        'hrHPV positive with high-grade dyskaryosis — high risk of significant cervical intraepithelial neoplasia.',
      suggestedAction:
        'Refer urgently for colposcopy (suspected-cancer / two-week-wait pathway per local policy).'
    });
  }

  if (conflictingResults(data)) {
    flags.push({
      id: 'F-CONFLICTING-RESULTS-001',
      category: 'other',
      priority: 'high',
      description: `Conflicting screening record. hrHPV ${hpv || 'unrecorded'}, cytology ${cytology || 'unrecorded'}.`,
      suggestedAction: 'Review the recorded findings promptly against eligibility and the original laboratory report.'
    });
  } else if (hpv === 'positive' && grade.resultClass === 'pending') {
    flags.push({
      id: 'F-POSITIVE-REVIEW-001',
      category: 'other',
      priority: 'medium',
      description: 'hrHPV positive with negative cytology. Recall decision pending.',
      suggestedAction: 'Review the outstanding checks and prior screening history.'
    });
  }

  // ─── Symptomatic — refer regardless of screen (HIGH) ────────
  if (data.symptoms.symptomatic === 'yes') {
    flags.push({
      id: 'F-SYMPTOMATIC-REFER-REGARDLESS-001',
      category: 'symptomatic-refer-regardless',
      priority: 'high',
      description:
        'Patient reports symptoms (abnormal bleeding, discharge, or pain). A negative screen does not exclude cancer in a symptomatic person.',
      suggestedAction:
        'Manage symptoms on the symptomatic (NICE NG12) pathway irrespective of the screening result.'
    });
  }

  // ─── Missing consent (HIGH) ─────────────────────────────────
  if (data.consent.consentGiven !== 'yes') {
    flags.push({
      id: 'F-MISSING-CONSENT-001',
      category: 'missing-consent',
      priority: 'high',
      description:
        'Informed consent to take the sample and process the result is not recorded as given.',
      suggestedAction:
        'Do not report the result until informed consent is recorded.'
    });
  }

  // ─── Inadequate sample (MEDIUM) ─────────────────────────────
  if (data.adequacy.sampleAdequacy === 'inadequate') {
    flags.push({
      id: 'F-INADEQUATE-SAMPLE-001',
      category: 'inadequate-sample',
      priority: 'medium',
      description:
        'The cytology sample is inadequate / unsatisfactory and cannot be tested.',
      suggestedAction:
        'Check prior results and the programme pathway for referral or repeat sampling after at least 3 months.'
    });
  }

  // ─── HPV positive, cytology outstanding (MEDIUM) ────────────
  if (hpv === 'positive' && GRADED_CYTOLOGY.indexOf(cytology) === -1) {
    flags.push({
      id: 'F-CYTOLOGY-OUTSTANDING-001',
      category: 'cytology-outstanding',
      priority: 'medium',
      description:
        'hrHPV positive but reflex cytology has not yet been graded — the result is not classifiable.',
      suggestedAction:
        'Check sample suitability and the outstanding reflex cytology with the laboratory.'
    });
  }

  // ─── Patient overdue (MEDIUM) ───────────────────────────────
  if (data.eligibility.overdue === 'yes' || isPast(data.eligibility.screenDueDate)) {
    flags.push({
      id: 'F-PATIENT-OVERDUE-001',
      category: 'patient-overdue',
      priority: 'medium',
      description:
        'Screening is overdue (recorded as overdue or the screen-due date has passed).',
      suggestedAction:
        'Prioritise recall and follow up any non-attendance.'
    });
  }

  // ─── Age outside eligible range (MEDIUM) ────────────────────
  if (validAge(age) && (age < MIN_AGE || age > MAX_AGE)) {
    flags.push({
      id: 'F-AGE-OUTSIDE-RANGE-001',
      category: 'age-outside-range',
      priority: 'medium',
      description:
        `Patient age ${age} is outside the routine ${MIN_AGE}-${MAX_AGE} screening range.`,
      suggestedAction:
        'Confirm eligibility; a routine screen is not indicated outside the programme age range.'
    });
  }

  // ─── Incomplete record (LOW) ────────────────────────────────
  if (grade.status === 'incomplete') {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete',
      priority: 'low',
      description:
        `Incomplete record. Review required for ${reviewReasons(data).join('; ')}.`,
      suggestedAction:
        'Treat any findings as provisional. Resolve the flagged issues before reporting.'
    });
  }

  // Sort: high > medium > low.
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectFlaggedIssues };
