import type { PriorityColour, PriorityLevel, TargetMinutes, TriageResult } from './types';

/** MTS priority colour token for a level. */
export function priorityColour(level: PriorityLevel): PriorityColour {
  switch (level) {
    case 1:
      return 'red';
    case 2:
      return 'orange';
    case 3:
      return 'yellow';
    case 4:
      return 'green';
    case 5:
      return 'blue';
  }
}

/** MTS priority name for a level. */
export function priorityName(level: PriorityLevel): string {
  switch (level) {
    case 1:
      return 'Immediate';
    case 2:
      return 'Very urgent';
    case 3:
      return 'Urgent';
    case 4:
      return 'Standard';
    case 5:
      return 'Non-urgent';
  }
}

/** Target time to first clinical assessment (minutes) for a level. */
export function targetMinutes(level: PriorityLevel): TargetMinutes {
  switch (level) {
    case 1:
      return 0;
    case 2:
      return 10;
    case 3:
      return 60;
    case 4:
      return 120;
    case 5:
      return 240;
  }
}

/** The assigned level and name; "Incomplete" when withheld, "At least" when provisional. */
export function priorityText(r: TriageResult): string {
  if (r.priorityLevel === null) return 'Incomplete';
  return `${r.provisional ? 'At least ' : ''}Level ${r.priorityLevel} — ${r.priorityName}`;
}

/** Target time to first clinical assessment. */
export function targetText(r: TriageResult): string {
  if (r.targetMinutes === null) return 'Not set until the triage is complete';
  if (r.targetMinutes === 0) return 'Immediately (0 min)';
  return `Within ${r.targetMinutes} min${r.provisional ? ' or sooner' : ''}`;
}

/** The supporting NEWS2 aggregate. */
export function news2Text(r: TriageResult): string {
  if (!r.news2Applies) return 'Not scored (under 16)';
  const red = r.news2AnyParameterThree ? ' (a single parameter scored 3)' : '';
  if (r.news2Total === null) return `Incomplete${red}`;
  return `${r.news2Complete ? '' : 'at least '}${r.news2Total}${red}`;
}

/** What the category rests on when no discriminator fired. */
export function noDiscriminatorText(r: TriageResult): string {
  return r.priorityLevel === null
    ? 'No discriminator has fired so far, but the triage is not complete. Do not read this as Standard or Non-urgent.'
    : `No discriminators fired — default ${r.priorityName} category.`;
}

/** Warning under the category, or '' when there is nothing to add. */
export function completenessNote(r: TriageResult): string {
  if (r.missingItems.length > 0) {
    return `Not recorded: ${r.missingItems.join(', ')}. The category and NEWS2 may understate risk.`;
  }
  return r.news2Applies
    ? ''
    : 'Under 16: the vital signs have not been scored. Use a paediatric early-warning chart (PEWS).';
}
