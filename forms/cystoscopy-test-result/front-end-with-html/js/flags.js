import { hasCriticalFinding, missingForConclusion } from './rules.js';

// Safety-critical flag detection for the Cystoscopy Test Result.
//
// Faithful vanilla-JavaScript port of the SvelteKit engine module
// `src/lib/engine/flagged-issues.ts`. Detects flags independently of the four
// axes. Flag categories mirror
// `sql/07_create_table_cystoscopy_test_result_grade_flag.sql`. Flags are
// returned sorted high → medium → low priority.

/**
 * @typedef {import('./types.js').CystoscopyResult} CystoscopyResult
 * @typedef {import('./types.js').Flag} Flag
 * @typedef {import('./types.js').FlagPriority} FlagPriority
 */

/**
 * Detect the safety-critical flags for a report.
 * @param {CystoscopyResult} r
 * @returns {Flag[]}
 */
function detectFlags(r) {
  /** @type {Flag[]} */
  const flags = [];

  // ─── critical-result-alert (auto-raised with a critical finding) ───
  if (hasCriticalFinding(r)) {
    flags.push({
      flagId: 'F-CRITICAL-RESULT-001',
      category: 'critical-result-alert',
      priority: 'high',
      description: 'A bladder tumour or suspicious lesion is present.',
      suggestedAction:
        'Communicate the critical result to the referrer immediately and book urgent TURBT / MDT referral.'
    });

    // critical result that has not yet been communicated
    if (!r.criticalResultCommunicated) {
      flags.push({
        flagId: 'F-CRITICAL-RESULT-002',
        category: 'critical-result-alert',
        priority: 'high',
        description: 'Critical finding present but the result has not been recorded as communicated.',
        suggestedAction: 'Contact the referrer now and record who was informed, with date and time.'
      });
    }
  }

  // ─── abnormal-requiring-action (procedure complication) ───
  if (
    r.complication === 'perforation' ||
    r.complication === 'bleeding' ||
    r.complication === 'uti'
  ) {
    flags.push({
      flagId: 'F-ABNORMAL-ACTION-001',
      category: 'abnormal-requiring-action',
      priority: r.complication === 'perforation' ? 'high' : 'medium',
      description: `A procedure complication (${r.complication}) requiring timely action is present.`,
      suggestedAction: 'Ensure the referrer is alerted and a clear action plan is documented.'
    });
  }

  // ─── urgent-referral ───
  if (r.urethralStricture || r.bladderStones) {
    flags.push({
      flagId: 'F-URGENT-REFERRAL-001',
      category: 'urgent-referral',
      priority: 'medium',
      description:
        'A urethral stricture or bladder stones are present and may warrant urgent referral.',
      suggestedAction: 'Consider urgent referral to the appropriate urology team.'
    });
  }

  // ─── inadequate-technique (limiting complication) ───
  if (r.complication === 'perforation') {
    flags.push({
      flagId: 'F-INADEQUATE-TECHNIQUE-001',
      category: 'inadequate-technique',
      priority: 'high',
      description: 'A perforation occurred; the examination may be incomplete or non-diagnostic.',
      suggestedAction: 'Consider repeating or supplementing the examination once safe to do so.'
    });
  }

  // ─── incidental-finding ───
  if (r.prostaticEnlargement || r.trabeculation) {
    flags.push({
      flagId: 'F-INCIDENTAL-FINDING-001',
      category: 'incidental-finding',
      priority: 'low',
      description: 'One or more incidental benign structural findings are documented.',
      suggestedAction: 'Manage the incidental finding per the relevant structured pathway.'
    });
  }

  // ─── missing-impression ───
  if (r.impression.trim() === '') {
    flags.push({
      flagId: 'F-MISSING-IMPRESSION-001',
      category: 'missing-impression',
      priority: 'medium',
      description: 'No impression / conclusion has been recorded.',
      suggestedAction: 'Add an impression that answers the clinical question.'
    });
  }

  // ─── missing-measurement ───
  if (r.bladderTumour && r.tumourSizeMm === null) {
    flags.push({
      flagId: 'F-MISSING-MEASUREMENT-001',
      category: 'missing-measurement',
      priority: 'low',
      description: 'A bladder tumour is reported but no measurement was recorded.',
      suggestedAction: 'Record the largest tumour size in millimetres for surveillance.'
    });
  }

  // ─── unexpected-finding (abnormal but no originating request linked) ───
  if (r.bladderTumour && r.originatingRequestReference.trim() === '') {
    flags.push({
      flagId: 'F-UNEXPECTED-FINDING-001',
      category: 'unexpected-finding',
      priority: 'low',
      description: 'A significant finding is present but no originating request reference is recorded.',
      suggestedAction: 'Link the report to the originating request to support discrepancy review.'
    });
  }

  // ─── incomplete report: names what a normal result still needs ───
  const missing = missingForConclusion(r);
  if (missing.length > 0) {
    flags.push({
      flagId: 'F-INCOMPLETE-REPORT-001',
      category: 'other',
      priority: 'medium',
      description: `Report incomplete. Not recorded: ${missing.join('; ')}.`,
      suggestedAction:
        'Record the missing items. Until then a normal result is withheld, and any other result is provisional ("at least").'
    });
  }

  // Sort: high > medium > low
  /** @type {Record<FlagPriority, number>} */
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectFlags };
