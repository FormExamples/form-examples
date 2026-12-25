import { CHECKLIST_ITEMS } from './types.js';

/**
 * Tally checklist results: count checked, and list unchecked field labels.
 * Pure function, no side effects.
 * @param {ReturnType<typeof import('./types.js').emptyAssessment>} data
 */
export function summariseReadiness(data) {
  const checklist = data.checklist || {};
  let checkedCount = 0;
  const uncheckedFields = [];
  for (const [field, label] of CHECKLIST_ITEMS) {
    if (checklist[field]) {
      checkedCount += 1;
    } else {
      uncheckedFields.push(label);
    }
  }
  return { checkedCount, totalCount: CHECKLIST_ITEMS.length, uncheckedFields };
}
