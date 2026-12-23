import type { AbnormalityLevel } from './types';

/** Returns a human-readable label for an abnormality level. */
export function abnormalityLevelLabel(level: AbnormalityLevel): string {
  switch (level) {
    case 'critical':
      return 'Critical';
    case 'severeAbnormality':
      return 'Severe Abnormality';
    case 'moderateAbnormality':
      return 'Moderate Abnormality';
    case 'mildAbnormality':
      return 'Mild Abnormality';
    case 'normal':
      return 'Normal';
    case 'draft':
      return 'Incomplete';
    default:
      return 'Unknown';
  }
}

/** Abnormality level colour class (Lily design tokens). */
export function abnormalityLevelColor(level: AbnormalityLevel): string {
  switch (level) {
    case 'critical':
      return 'bg-error text-error-content border-error';
    case 'severeAbnormality':
      return 'bg-warning text-warning-content border-warning';
    case 'moderateAbnormality':
      return 'bg-warning text-warning-content border-warning';
    case 'mildAbnormality':
      return 'bg-info text-info-content border-info';
    case 'normal':
      return 'bg-success text-success-content border-success';
    case 'draft':
      return 'bg-base-300 text-base-content border-base-300';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** The level to show, with "At least" while a core result is missing. */
export function abnormalityResultLabel(level: AbnormalityLevel, provisional: boolean): string {
  const label = abnormalityLevelLabel(level);
  return provisional ? `At least ${label}` : label;
}
