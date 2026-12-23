import { auditCThreshold, gadKeys, phqKeys, tallyAuditC, tallyItems } from './mh-rules.js';

// Flagged-issue detection. Independent of PHQ-9 / GAD-7 totals (which the
// grader computes), this module raises clinician-facing alerts for
// safety-critical risk findings: suicidal ideation, self-harm, harm to
// others, severe depression / anxiety, hazardous substance use, missing
// safety plan, housing instability, low support, severe functional
// impairment.
//
// Mirrors `src/lib/engine/flagged-issues.ts` from the SvelteKit reference.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').AdditionalFlag} AdditionalFlag
 */

/**
 * @param {AssessmentData} data
 * @returns {AdditionalFlag[]}
 */
function detectAdditionalFlags(data) {
  /** @type {AdditionalFlag[]} */
  const flags = [];

  // ─── Suicidal ideation alerts ─────────────────────────────
  if (data.riskAssessment.suicidalIdeation === 'active-with-plan') {
    flags.push({
      id: 'FLAG-SI-001',
      category: 'Suicidal Ideation',
      message: 'ACTIVE suicidal ideation WITH PLAN - immediate safety assessment required',
      priority: 'high'
    });
  } else if (data.riskAssessment.suicidalIdeation === 'active-no-plan') {
    flags.push({
      id: 'FLAG-SI-002',
      category: 'Suicidal Ideation',
      message: 'Active suicidal ideation without plan - safety assessment required',
      priority: 'high'
    });
  } else if (data.riskAssessment.suicidalIdeation === 'passive') {
    flags.push({
      id: 'FLAG-SI-003',
      category: 'Suicidal Ideation',
      message: 'Passive suicidal ideation reported - monitor closely',
      priority: 'high'
    });
  }

  // ─── PHQ-9 item 9 (suicidal thoughts) ─────────────────────
  if (
    data.phqResponses.suicidalThoughts !== null &&
    data.phqResponses.suicidalThoughts !== undefined &&
    data.phqResponses.suicidalThoughts > 0
  ) {
    flags.push({
      id: 'FLAG-PHQ9-SI',
      category: 'Suicidal Ideation',
      message:
        `PHQ-9 Item 9 (thoughts of self-harm) scored ${data.phqResponses.suicidalThoughts}/3 - requires follow-up`,
      priority: 'high'
    });
  }

  // ─── Self-harm alerts ─────────────────────────────────────
  if (data.riskAssessment.selfHarm === 'current') {
    flags.push({
      id: 'FLAG-SH-001',
      category: 'Self-Harm',
      message: 'CURRENT self-harm reported - immediate intervention needed',
      priority: 'high'
    });
  } else if (data.riskAssessment.selfHarm === 'past') {
    flags.push({
      id: 'FLAG-SH-002',
      category: 'Self-Harm',
      message: 'History of self-harm reported',
      priority: 'medium'
    });
  }

  // ─── Harm to others ───────────────────────────────────────
  if (data.riskAssessment.harmToOthers === 'intent') {
    flags.push({
      id: 'FLAG-HO-001',
      category: 'Harm to Others',
      message: 'Intent to harm others reported - duty to warn assessment required',
      priority: 'high'
    });
  } else if (data.riskAssessment.harmToOthers === 'thoughts') {
    flags.push({
      id: 'FLAG-HO-002',
      category: 'Harm to Others',
      message: 'Thoughts of harm to others reported - clinical assessment required',
      priority: 'high'
    });
  }

  // ─── Severe depression ────────────────────────────────────
  const phq9 = tallyItems(phqKeys.map((key) => data.phqResponses[key]));
  const phq9Score = `${phq9.complete ? '' : 'at least '}${phq9.answeredTotal}`;
  if (phq9.answeredTotal >= 20) {
    flags.push({
      id: 'FLAG-DEP-001',
      category: 'Depression',
      message: `Severe depression (PHQ-9: ${phq9Score}/27) - urgent clinical review recommended`,
      priority: 'high'
    });
  } else if (phq9.answeredTotal >= 15) {
    flags.push({
      id: 'FLAG-DEP-002',
      category: 'Depression',
      message: `Moderately severe depression (PHQ-9: ${phq9Score}/27) - treatment adjustment may be needed`,
      priority: 'medium'
    });
  }

  // ─── Severe anxiety ───────────────────────────────────────
  const gad7 = tallyItems(gadKeys.map((key) => data.gadResponses[key]));
  const gad7Score = `${gad7.complete ? '' : 'at least '}${gad7.answeredTotal}`;
  if (gad7.answeredTotal >= 15) {
    flags.push({
      id: 'FLAG-ANX-001',
      category: 'Anxiety',
      message: `Severe anxiety (GAD-7: ${gad7Score}/21) - clinical review recommended`,
      priority: 'medium'
    });
  }

  // ─── Substance use ────────────────────────────────────────
  const auditC = tallyAuditC(data.substanceUse);
  if (auditC.answeredTotal >= auditCThreshold) {
    flags.push({
      id: 'FLAG-SUB-001',
      category: 'Substance Use',
      message: `Elevated AUDIT-C score (${auditC.complete ? '' : 'at least '}${auditC.answeredTotal}/12) - hazardous drinking screen positive`,
      priority: 'high'
    });
  }

  if (data.substanceUse.drugUse === 'regular') {
    flags.push({
      id: 'FLAG-SUB-002',
      category: 'Substance Use',
      message: 'Regular drug use reported - substance use assessment recommended',
      priority: 'high'
    });
  } else if (data.substanceUse.drugUse === 'occasional') {
    flags.push({
      id: 'FLAG-SUB-003',
      category: 'Substance Use',
      message: 'Occasional drug use reported',
      priority: 'medium'
    });
  }

  // ─── No safety plan ───────────────────────────────────────
  if (
    data.riskAssessment.suicidalIdeation !== '' &&
    data.riskAssessment.suicidalIdeation !== 'none' &&
    data.riskAssessment.hasSafetyPlan === 'no'
  ) {
    flags.push({
      id: 'FLAG-SAFETY-001',
      category: 'Safety Planning',
      message: 'Suicidal ideation present but NO safety plan in place',
      priority: 'high'
    });
  }

  // ─── Housing instability ──────────────────────────────────
  if (data.socialFunctional.housingStatus === 'homeless') {
    flags.push({
      id: 'FLAG-SOCIAL-001',
      category: 'Social',
      message: 'Patient is homeless - social services referral recommended',
      priority: 'high'
    });
  } else if (data.socialFunctional.housingStatus === 'unstable') {
    flags.push({
      id: 'FLAG-SOCIAL-002',
      category: 'Social',
      message: 'Unstable housing reported - may affect treatment adherence',
      priority: 'medium'
    });
  }

  // ─── No support system ────────────────────────────────────
  if (data.socialFunctional.supportSystem === 'none') {
    flags.push({
      id: 'FLAG-SOCIAL-003',
      category: 'Social',
      message: 'No support system identified - increased isolation risk',
      priority: 'medium'
    });
  }

  // ─── Severe functional impairment ─────────────────────────
  if (data.socialFunctional.functionalImpairment === 'severe') {
    flags.push({
      id: 'FLAG-FUNC-001',
      category: 'Functional',
      message: 'Severe functional impairment reported',
      priority: 'medium'
    });
  }

  // ─── Unanswered items ─────────────────────────────────────
  const missing = [
    { name: 'PHQ-9', items: 9, answered: phq9.answeredCount },
    { name: 'GAD-7', items: 7, answered: gad7.answeredCount },
    { name: 'AUDIT-C', items: 3, answered: auditC.answeredCount }
  ]
    .filter((q) => q.answered < q.items)
    .map((q) => `${q.items - q.answered} of ${q.items} ${q.name} items`);
  if (missing.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete Assessment',
      message: `Unanswered: ${missing.join(', ')} - a total is given only when every item is answered`,
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectAdditionalFlags };
