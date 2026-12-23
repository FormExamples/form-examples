// Combines the 4 independent instrument scores into one report object.
// There is no cross-instrument composite score - each instrument is
// scored on its own terms; this just aggregates the 4 results for the
// summary step / report view.

import { computeSf36 } from './sf36-rules.js';
import { computeNdi, NDI_MAX_UNANSWERED } from './ndi-rules.js';
import { computeMjoa } from './mjoa-rules.js';
import { computeEq5d } from './eq5d-rules.js';

/**
 * @typedef {Object} FlaggedIssue
 * @property {string} id
 * @property {string} category
 * @property {'high' | 'medium' | 'low'} priority
 * @property {string} description
 * @property {string} suggestedAction
 */

/** Items the patient left blank, by instrument. */
function countUnanswered(section, except = []) {
  return Object.entries(section).filter(
    ([field, v]) => !except.includes(field) && (v === null || v === undefined)
  ).length;
}

/**
 * One flag for each instrument with a blank item, saying how the score was
 * affected.
 * @param {ReturnType<typeof import('./types.js').emptyAssessment>} data
 * @returns {FlaggedIssue[]}
 */
function detectIncompleteInstruments(data) {
  const flags = [];
  const add = (id, category, description) =>
    flags.push({
      id,
      category,
      priority: 'medium',
      description,
      suggestedAction: 'Complete the missing answers with the patient, or record why they are missing.'
    });

  // Not part of any domain: the change since last year is collected but not scored.
  const sf36 = countUnanswered(data.sf36, ['healthChangeVsYearAgo']);
  if (sf36 > 0) {
    add('SF36-INCOMPLETE', 'SF-36v2', `${sf36} of 35 scored items unanswered. A domain score is the mean of its answered items.`);
  }
  const ndi = countUnanswered(data.ndi);
  if (ndi > 0) {
    add(
      'NDI-INCOMPLETE',
      'NDI',
      ndi > NDI_MAX_UNANSWERED
        ? `${ndi} of 10 sections unanswered. The NDI allows two at most, so it has no score.`
        : `${ndi} of 10 sections unanswered. The score is scaled from the answered sections.`
    );
  }
  const mjoa = countUnanswered(data.mjoa);
  if (mjoa > 0) {
    add('MJOA-INCOMPLETE', 'mJOA', `${mjoa} of 6 subscales unanswered. The mJOA has no total.`);
  }
  const eq5d = countUnanswered(data.eq5d, ['vasScore']);
  if (eq5d > 0) {
    add('EQ5D-INCOMPLETE', 'EQ-5D-3L', `${eq5d} of 5 dimensions unanswered. The EQ-5D has no index value.`);
  }
  return flags;
}

/**
 * @param {ReturnType<typeof import('./types.js').emptyAssessment>} data
 */
function computeAllScores(data) {
  return {
    sf36: computeSf36(data.sf36),
    ndi: computeNdi(data.ndi),
    mjoa: computeMjoa(data.mjoa),
    eq5d: computeEq5d(data.eq5d),
    flaggedIssues: detectIncompleteInstruments(data)
  };
}

export { computeAllScores, detectIncompleteInstruments };
