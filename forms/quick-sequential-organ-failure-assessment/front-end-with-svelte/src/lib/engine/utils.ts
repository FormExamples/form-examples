import type { AgeBand, CareSetting, ClinicianRole, Priority, RiskBand, Sex } from './types';

/** Risk-band label for display. */
export function riskBandLabel(band: RiskBand): string {
  switch (band) {
    case 'lower':
      return 'Lower risk (qSOFA 0-1)';
    case 'higher':
      return 'Higher risk (qSOFA 2-3)';
    default:
      return 'Incomplete';
  }
}

/** Total for display. While items are unanswered it is a lower bound, not a result. */
export function totalLabel(total: number | null, complete: boolean): string {
  if (total === null) return '—';
  return complete ? String(total) : `At least ${total}`;
}

/** Band for display, marked provisional while items are unanswered. */
export function gradedBandLabel(band: RiskBand, complete: boolean): string {
  const label = riskBandLabel(band);
  if (band === '' || complete) return label;
  // The label's score range would read as the total, which is not known yet.
  const name = label.replace(/ \(.*\)$/, '');
  return band === 'higher'
    ? `${name} (provisional)`
    : `At least ${name.toLowerCase()} (provisional)`;
}

/** Point readout for one criterion. */
export function pointLabel(point: 0 | 1 | null): string {
  if (point === null) return 'Not recorded';
  return `${point} point ${point === 1 ? '(positive)' : '(negative)'}`;
}

/**
 * Lily-token colour utility classes for the risk-band badge/banner.
 * Lower risk → success; higher risk → error.
 */
export function riskBandColor(band: RiskBand): string {
  switch (band) {
    case 'lower':
      return 'bg-success text-success-content border-success';
    case 'higher':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Lily-token colour utility classes for a criterion point pill (1 = warning). */
export function pointColor(point: 0 | 1 | null): string {
  return point === 1
    ? 'bg-warning text-warning-content border-warning'
    : 'bg-base-300 text-base-content border-base-300';
}

/** Lily-token colour utility classes for a flag priority. */
export function priorityColor(priority: Priority): string {
  switch (priority) {
    case 'high':
      return 'bg-error text-error-content border-error';
    case 'medium':
      return 'bg-warning text-warning-content border-warning';
    case 'low':
      return 'bg-base-300 text-base-content border-base-300';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Flag-priority label. */
export function priorityLabel(priority: Priority): string {
  switch (priority) {
    case 'high':
      return 'HIGH';
    case 'medium':
      return 'MEDIUM';
    case 'low':
      return 'LOW';
    default:
      return '';
  }
}

/** Assessing-clinician role label. */
export function clinicianRoleLabel(role: ClinicianRole): string {
  switch (role) {
    case 'doctor':
      return 'Doctor';
    case 'nurse':
      return 'Nurse';
    case 'paramedic':
      return 'Paramedic';
    case 'other':
      return 'Other';
    default:
      return '';
  }
}

/** Care-setting label. */
export function careSettingLabel(setting: CareSetting): string {
  switch (setting) {
    case 'emergency-department':
      return 'Emergency department';
    case 'ward':
      return 'Ward';
    case 'pre-hospital':
      return 'Pre-hospital';
    case 'other':
      return 'Other';
    default:
      return '';
  }
}

/** Patient-sex label. */
export function sexLabel(sex: Sex): string {
  switch (sex) {
    case 'female':
      return 'Female';
    case 'male':
      return 'Male';
    case 'intersex':
      return 'Intersex';
    case 'unknown':
      return 'Unknown';
    default:
      return '';
  }
}

/** Adult age-band label. */
export function ageBandLabel(band: AgeBand): string {
  switch (band) {
    case '16-39':
      return '16-39';
    case '40-59':
      return '40-59';
    case '60-74':
      return '60-74';
    case '75-plus':
      return '75 and over';
    default:
      return '';
  }
}
