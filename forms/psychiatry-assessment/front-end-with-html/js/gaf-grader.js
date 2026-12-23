import { gafRules } from './gaf-rules.js';

// Mirrors the SvelteKit engine (`src/lib/engine/gaf-grader.ts`).

/** The ten published GAF bands, by their lowest score. */
function gafBandFor(score) {
  if (score === null) return '';
  const low = Math.floor((score - 1) / 10) * 10 + 1;
  return `${low}-${low + 9}`;
}

/**
 * Records the clinician's GAF rating and lists the findings to weigh with it.
 *
 * The GAF is a clinician's judgement: symptom severity or functioning,
 * whichever is worse. It has no additive formula, so the score is never
 * computed here. A missing or out-of-range rating gives no score and no band
 * (the scale reserves 0 for "inadequate information").
 *
 * @param {import('./types.js').AssessmentData} data
 * @returns {{ gafScore: number | null, gafBand: string, firedRules: import('./types.js').FiredRule[] }}
 */
function gradeGAF(data) {
  const firedRules = [];
  for (const rule of gafRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          domain: rule.domain,
          description: rule.description
        });
      }
    } catch (e) {
      console.warn(`GAF rule ${rule.id} evaluation failed:`, e);
    }
  }
  const rated = data.globalFunctioning?.gafScore ?? null;
  const gafScore = Number.isInteger(rated) && rated >= 1 && rated <= 100 ? rated : null;
  return { gafScore, gafBand: gafBandFor(gafScore), firedRules };
}

export { gafBandFor, gradeGAF };
