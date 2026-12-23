// Clinical-summary rules for the PCL-5, fired from the graded result.
//
// PCL-001: the total is at or above the provisional PTSD cut-off (33)
// PCL-002: the DSM-5 symptom pattern is met

/**
 * @param {number} answeredTotal
 * @param {import('./types.js').CutOffCategory} category
 * @param {boolean} provisional
 * @param {boolean | null} probableDsm5
 * @returns {import('./types.js').FiredRule[]}
 */
function detectFiredRules(answeredTotal, category, provisional, probableDsm5) {
  /** @type {import('./types.js').FiredRule[]} */
  const firedRules = [];

  if (category === 'At or above cut-off') {
    firedRules.push({
      id: 'PCL-001',
      category: 'Provisional PTSD cut-off',
      description: `${provisional ? 'The items answered so far total' : 'Total score'} ${answeredTotal}, at or above the provisional PTSD cut-off of 33.`,
      severity: 'high'
    });
  }

  if (probableDsm5) {
    firedRules.push({
      id: 'PCL-002',
      category: 'DSM-5 symptom pattern',
      description:
        'Symptom pattern meets the DSM-5 rule for a provisional PTSD diagnosis (B ≥ 1, C ≥ 1, D ≥ 2, E ≥ 2 items rated ≥ 2).',
      severity: 'high'
    });
  }

  return firedRules;
}

export { detectFiredRules };
