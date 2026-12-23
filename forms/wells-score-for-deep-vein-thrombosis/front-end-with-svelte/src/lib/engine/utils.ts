import type {
  AgeBand,
  CareSetting,
  ClinicianRole,
  Priority,
  RecommendedInvestigation,
  Sex,
  SymptomaticLeg,
  ThreeLevelBand,
  TwoLevelBand,
  YesNo
} from './types';

/** Two-level (NICE NG158) band label for display. */
export function twoLevelBandLabel(band: TwoLevelBand): string {
  switch (band) {
    case 'likely':
      return 'DVT likely (Wells >= 2)';
    case 'unlikely':
      return 'DVT unlikely (Wells <= 1)';
    default:
      return 'Incomplete';
  }
}

/** Three-level (original Wells) band label for display. */
export function threeLevelBandLabel(band: ThreeLevelBand): string {
  switch (band) {
    case 'low':
      return 'Low probability';
    case 'moderate':
      return 'Moderate probability';
    case 'high':
      return 'High probability';
    default:
      return 'Incomplete';
  }
}

/** Two-level band for display, marked provisional while criteria are unanswered. */
export function gradedTwoLevelBandLabel(band: TwoLevelBand, complete: boolean): string {
  return band === 'likely' && !complete
    ? 'DVT likely (Wells >= 2, provisional)'
    : twoLevelBandLabel(band);
}

/** Three-level band for display, marked provisional while criteria are unanswered. */
export function gradedThreeLevelBandLabel(band: ThreeLevelBand, complete: boolean): string {
  if (band === '' || complete) return threeLevelBandLabel(band);
  return band === 'high'
    ? 'High probability (provisional)'
    : 'At least moderate probability (provisional)';
}

/** Total for display. While criteria are unanswered it is a lower bound, not a result. */
export function totalLabel(total: number | null, complete: boolean): string {
  if (total === null) return '—';
  return complete ? String(total) : `At least ${total}`;
}

/** Sum the points scored so far by the named criteria. */
export function sumPoints(points: Record<string, number | null>, criteria: string[]): number {
  return criteria.reduce((sum, c) => sum + (points[c] ?? 0), 0);
}

/**
 * Lily-token colour utility classes for the two-level band badge/banner.
 * DVT likely → error; DVT unlikely → success.
 */
export function twoLevelBandColor(band: TwoLevelBand): string {
  switch (band) {
    case 'likely':
      return 'bg-error text-error-content border-error';
    case 'unlikely':
      return 'bg-success text-success-content border-success';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Lily-token colour utility classes for the three-level band badge. */
export function threeLevelBandColor(band: ThreeLevelBand): string {
  switch (band) {
    case 'high':
      return 'bg-error text-error-content border-error';
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'low':
      return 'bg-success text-success-content border-success';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Lily-token colour utility classes for a criterion point pill. */
export function pointColor(point: number | null): string {
  if (point === null) return 'bg-base-300 text-base-content border-base-300';
  if (point > 0) {
    return 'bg-warning text-warning-content border-warning';
  }
  if (point < 0) {
    return 'bg-info text-info-content border-info';
  }
  return 'bg-base-300 text-base-content border-base-300';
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

/** Recommended-investigation label. */
export function recommendedInvestigationLabel(inv: RecommendedInvestigation): string {
  switch (inv) {
    case 'proximal-leg-vein-ultrasound':
      return 'Proximal leg vein ultrasound';
    case 'd-dimer':
      return 'D-dimer';
    default:
      return 'Incomplete';
  }
}

/** Assessing-clinician role label. */
export function clinicianRoleLabel(role: ClinicianRole): string {
  switch (role) {
    case 'doctor':
      return 'Doctor';
    case 'nurse-practitioner':
      return 'Nurse practitioner';
    case 'physician-associate':
      return 'Physician associate';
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
    case 'ambulatory':
      return 'Ambulatory / same-day emergency care';
    case 'acute-medical-unit':
      return 'Acute medical unit';
    case 'dvt-clinic':
      return 'DVT / anticoagulation clinic';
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
    case '18-39':
      return '18-39';
    case '40-64':
      return '40-64';
    case '65-74':
      return '65-74';
    case '75-84':
      return '75-84';
    case '85-plus':
      return '85 and over';
    default:
      return '';
  }
}

/** Symptomatic-leg label. */
export function symptomaticLegLabel(leg: SymptomaticLeg): string {
  switch (leg) {
    case 'left':
      return 'Left';
    case 'right':
      return 'Right';
    default:
      return '';
  }
}

/** Yes/No label. */
export function yesNoLabel(v: YesNo): string {
  switch (v) {
    case 'yes':
      return 'Yes';
    case 'no':
      return 'No';
    default:
      return 'Not recorded';
  }
}
