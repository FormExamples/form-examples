import type {
  AdditionalFlag,
  AssessmentData,
  ClinicalIndicators,
  GradingResult,
  LinguisticRating
} from './types.js';
import { gradeText, listItems } from './utils.js';

// Flags for the examiner and the assessment lead. Priorities:
//   high   - a grade below B; intelligibility 0-2; information-gathering or
//            information-giving not demonstrated; any indicator not demonstrated
//            in a safety-critical scenario
//   medium - a grade near the B boundary; another weak criterion; a missing rating
//   low    - room to improve; role-plays that differ; examiner notes

/** A rating as a finite number, or null when it is not given. */
function n(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const x = Number(v);
  return Number.isFinite(x) ? x : null;
}

/** The lower of the two role-play ratings; null when neither is given. */
function lowestLinguistic(data: AssessmentData, field: keyof LinguisticRating): number | null {
  const a = n(data.linguisticRolePlay1?.[field]);
  const b = n(data.linguisticRolePlay2?.[field]);
  if (a === null) return b;
  if (b === null) return a;
  return Math.min(a, b);
}

export function detectAdditionalFlags(
  data: AssessmentData,
  grading: GradingResult
): AdditionalFlag[] {
  const flags: AdditionalFlag[] = [];

  const safetyCritical =
    data.rolePlay1?.safetyCriticality === 'high' || data.rolePlay2?.safetyCriticality === 'high';

  // ─── Grade ─────────────────────────────────────────────────
  const shown =
    gradeText(grading) + (grading.scaledScore === null ? '' : ` (${grading.scaledScore}/500)`);
  if (grading.grade === 'E' || grading.grade === 'D') {
    flags.push({
      id: 'FLAG-GRADE-001',
      category: 'Overall Grade',
      message: `${shown} — well below Grade B, which most UK regulators ask for; remediation required before clinical practice.`,
      priority: 'high'
    });
  } else if (grading.grade === 'C') {
    flags.push({
      id: 'FLAG-GRADE-002',
      category: 'Overall Grade',
      message: `${shown} — below Grade B, which most UK regulators ask for; targeted preparation recommended.`,
      priority: 'high'
    });
  } else if (grading.grade === 'C+') {
    flags.push({
      id: 'FLAG-GRADE-003',
      category: 'Overall Grade',
      message: `${shown} — just below Grade B, which most UK regulators ask for.`,
      priority: 'high'
    });
  }

  if (grading.scaledScore !== null && grading.scaledScore >= 330 && grading.scaledScore < 360) {
    flags.push({
      id: 'FLAG-GRADE-004',
      category: 'Overall Grade',
      message: `Score ${grading.scaledScore}/500 is close to the Grade B boundary (350) — a second examiner should mark it.`,
      priority: 'medium'
    });
  }

  // ─── Ratings still to give ─────────────────────────────────
  if (grading.missingItems.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Completeness',
      message: `Not rated: ${listItems(grading.missingItems)}. The grade is not final until every criterion is rated.`,
      priority: 'medium'
    });
  }

  // ─── Critical linguistic floor: intelligibility ────────────
  const intelligibilityLow = lowestLinguistic(data, 'intelligibility');
  if (intelligibilityLow !== null && intelligibilityLow <= 2) {
    flags.push({
      id: 'FLAG-LING-INT-001',
      category: 'Intelligibility',
      message: `Intelligibility rated ${intelligibilityLow}/6 in at least one role-play — patient comprehension at risk; intelligibility is a clinical-safety concern.`,
      priority: 'high'
    });
  } else if (intelligibilityLow !== null && intelligibilityLow === 3) {
    flags.push({
      id: 'FLAG-LING-INT-002',
      category: 'Intelligibility',
      message:
        'Intelligibility rated 3/6 — acceptable but with regular lapses; pronunciation work recommended.',
      priority: 'medium'
    });
  }

  // ─── Fluency ────────────────────────────────────────────────
  const fluencyLow = lowestLinguistic(data, 'fluency');
  if (fluencyLow !== null && fluencyLow <= 3) {
    flags.push({
      id: 'FLAG-LING-FLU-001',
      category: 'Fluency',
      message: `Fluency rated ${fluencyLow}/6 in at least one role-play — hesitation likely to disrupt the consultation flow.`,
      priority: 'medium'
    });
  }

  // ─── Appropriateness of language ───────────────────────────
  const appLow = lowestLinguistic(data, 'appropriatenessOfLanguage');
  if (appLow !== null && appLow <= 2) {
    flags.push({
      id: 'FLAG-LING-APP-001',
      category: 'Appropriateness of Language',
      message: `Appropriateness of Language rated ${appLow}/6 — register or jargon unsuitable for patient-facing communication.`,
      priority: 'medium'
    });
  }

  // ─── Grammar & expression ──────────────────────────────────
  const grmLow = lowestLinguistic(data, 'resourcesOfGrammarAndExpression');
  if (grmLow !== null && grmLow <= 2) {
    flags.push({
      id: 'FLAG-LING-GRM-001',
      category: 'Resources of Grammar & Expression',
      message: `Grammar & Expression rated ${grmLow}/6 — limited range may compromise the precision of clinical questions.`,
      priority: 'medium'
    });
  }

  // ─── Clinical communication critical failures ─────────────
  const ci: Partial<ClinicalIndicators> = data.clinicalIndicators || {};
  const criticalIndicators: {
    field: Exclude<keyof ClinicalIndicators, 'examinerNotes'>;
    label: string;
  }[] = [
    { field: 'relationshipBuilding', label: 'Relationship-building' },
    { field: 'understandingPatientPerspective', label: 'Understanding patient’s perspective' },
    { field: 'providingStructure', label: 'Providing structure' },
    { field: 'informationGathering', label: 'Information-gathering' },
    { field: 'informationGiving', label: 'Information-giving' }
  ];

  for (const ind of criticalIndicators) {
    const v = n(ci[ind.field]);
    if (v === null) continue;
    // Without these two the history is missed, or the patient leaves uninformed.
    const patientSafety =
      safetyCritical || ind.field === 'informationGathering' || ind.field === 'informationGiving';
    if (v === 0) {
      flags.push({
        id: `FLAG-CLIN-${ind.field}-0`,
        category: 'Clinical Communication',
        message: `${ind.label} rated 0/3 — indicator not demonstrated${patientSafety ? '; this is a patient-safety concern' : ''}.`,
        priority: patientSafety ? 'high' : 'medium'
      });
    } else if (v === 1) {
      flags.push({
        id: `FLAG-CLIN-${ind.field}-1`,
        category: 'Clinical Communication',
        message: `${ind.label} rated 1/3 — only partially demonstrated; targeted coaching recommended.`,
        priority: 'medium'
      });
    } else if (v === 2) {
      flags.push({
        id: `FLAG-CLIN-${ind.field}-2`,
        category: 'Clinical Communication',
        message: `${ind.label} rated 2/3 — satisfactory with room to improve.`,
        priority: 'low'
      });
    }
  }

  // ─── Single low linguistic criterion (otherwise strong) ────
  if (grading.grade === 'B' || grading.grade === 'A') {
    const lows = grading.perCriterionScores.filter(
      (s) => s.domain === 'linguistic' && s.meanScore !== null && s.meanScore <= 3
    );
    for (const low of lows) {
      flags.push({
        id: `FLAG-LING-LOW-${low.id}`,
        category: 'Improvement Area',
        message: `${low.label} mean ${low.meanScore}/6 — below the candidate’s overall standard; isolate and rehearse this area.`,
        priority: 'medium'
      });
    }
  }

  // ─── Imbalance between role-plays ──────────────────────────
  const rpDiffs = grading.perCriterionScores.filter(
    (s) =>
      s.domain === 'linguistic' &&
      s.rolePlay1Score !== null &&
      s.rolePlay2Score !== null &&
      Math.abs(s.rolePlay1Score - s.rolePlay2Score) >= 2
  );
  for (const d of rpDiffs) {
    flags.push({
      id: `FLAG-RP-DIFF-${d.id}`,
      category: 'Role-play Variability',
      message: `${d.label}: ${d.rolePlay1Score}/6 in role-play 1 vs ${d.rolePlay2Score}/6 in role-play 2 — performance varied with the scenario type.`,
      priority: 'low'
    });
  }

  // ─── Examiner notes present ────────────────────────────────
  if ((data.rolePlay1?.examinerNotes || '').trim().length > 0) {
    flags.push({
      id: 'FLAG-NOTES-RP1',
      category: 'Examiner Notes',
      message: 'Examiner provided narrative comments on role-play 1.',
      priority: 'low'
    });
  }
  if ((data.rolePlay2?.examinerNotes || '').trim().length > 0) {
    flags.push({
      id: 'FLAG-NOTES-RP2',
      category: 'Examiner Notes',
      message: 'Examiner provided narrative comments on role-play 2.',
      priority: 'low'
    });
  }
  if ((ci.examinerNotes || '').trim().length > 0) {
    flags.push({
      id: 'FLAG-NOTES-CLIN',
      category: 'Examiner Notes',
      message: 'Examiner provided narrative comments on clinical communication.',
      priority: 'low'
    });
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}
