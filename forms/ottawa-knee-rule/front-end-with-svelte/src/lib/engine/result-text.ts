import type { Decision } from './types';

/** Imaging-decision label for display; a withheld decision is "Incomplete". */
export function decisionLabel(decision: Decision): string {
  switch (decision) {
    case 'xray-indicated':
      return 'X-ray indicated';
    case 'xray-not-indicated':
      return 'X-ray not indicated';
    default:
      return 'Incomplete';
  }
}

/** State of one criterion. */
export function criterionStateLabel(present: boolean | null): string {
  if (present === null) return 'Not answered';
  return present ? 'Present' : 'Absent';
}

/** One sentence on what the decision rests on. */
export function decisionReason(decision: Decision): string {
  switch (decision) {
    case 'xray-indicated':
      return 'One or more Ottawa Knee Rule criteria are present (ANY-of).';
    case 'xray-not-indicated':
      return 'All five Ottawa Knee Rule criteria are absent.';
    default:
      return 'No criterion is present so far, but not all five have been answered.';
  }
}

/** Recommended action, as a bold lead and the text after it. */
export function recommendedAction(decision: Decision): { lead: string; text: string } {
  switch (decision) {
    case 'xray-indicated':
      return {
        lead: 'X-ray indicated.',
        text: 'Obtain a knee radiograph series per local protocol and manage findings accordingly.'
      };
    case 'xray-not-indicated':
      return {
        lead: 'X-ray not indicated.',
        text: 'A knee radiograph is not required. Provide symptomatic treatment, safety-netting, and follow-up advice; re-assess if symptoms fail to settle. The rule assesses the need for imaging and does not exclude a fracture on its own.'
      };
    default:
      return {
        lead: 'Decision incomplete.',
        text: 'Do not read this as "not indicated". Record the missing findings listed in the flagged issues.'
      };
  }
}
