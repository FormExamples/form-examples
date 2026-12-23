// Clinical-summary rules for the PCL-5, fired from the graded result.
//
// PCL-001: the total is at or above the provisional PTSD cut-off (33)
// PCL-002: the DSM-5 symptom pattern is met

import type { CutOffCategory, FiredRule } from './types';

export function detectFiredRules(
  answeredTotal: number,
  category: CutOffCategory,
  provisional: boolean,
  probableDsm5: boolean | null
): FiredRule[] {
  const firedRules: FiredRule[] = [];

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
