// Public exports for the $lib alias.
export * from './engine/types';
export { evaluateFp92a } from './engine/fp92a-validator';
export { fp92aRules } from './engine/fp92a-rules';
export { detectAdditionalFlags } from './engine/flagged-issues';
export {
  addYears,
  ageInYears,
  conditionLabel,
  isFilled,
  looksLikeNhsNumber,
  nextAction,
  outcomeLabel,
  priorityColor,
  priorityLabel,
  priorityOrder,
  todayIso
} from './engine/utils';
export { emptyApplication } from './engine/factory';
export { application } from './stores/application.svelte';
export { steps, TOTAL_STEPS } from './config/steps';
