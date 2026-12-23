import type {
  GradingResult,
  CareSetting,
  ClinicianRole,
  Comorbidity,
  Diagnosis,
  Priority,
  RiskBand,
  Sex,
  Stigmata,
  YesNo
} from './types';

/** Risk-band label for display. */
export function riskBandLabel(band: RiskBand): string {
  switch (band) {
    case 'low':
      return 'Low risk';
    case 'intermediate':
      return 'Intermediate risk';
    case 'high':
      return 'High risk';
    case 'clinical-only':
      return 'Clinical score only (pre-endoscopy)';
    default:
      return 'Incomplete';
  }
}

/** The clinical (pre-endoscopy) score as shown. */
export function clinicalText(grade: GradingResult): string {
  if (grade.clinicalRockallScore !== null) return `${grade.clinicalRockallScore} of 7`;
  return grade.minimumClinicalScore > 0
    ? `At least ${grade.minimumClinicalScore} of 7`
    : 'No total yet';
}

/** The deciding score as shown: full once endoscopy is done, otherwise clinical. */
export function scoreText(grade: GradingResult): string {
  if (!grade.endoscopyDone) return clinicalText(grade);
  if (grade.fullRockallScore !== null) return `${grade.fullRockallScore} of 11`;
  return grade.provisional ? `At least ${grade.minimumScore} of 11` : 'No total yet';
}

/** The band as shown. One that unanswered items can still raise is "at least". */
export function bandText(grade: GradingResult): string {
  const label = riskBandLabel(grade.riskBand);
  return grade.provisional && grade.riskBand === 'intermediate'
    ? `At least ${label.charAt(0).toLowerCase()}${label.slice(1)}`
    : label;
}

/**
 * Lily-token colour utility classes for the risk-band badge/banner.
 * low → success; intermediate / clinical-only → warning; high → error.
 */
export function riskBandColor(band: RiskBand | ''): string {
  switch (band) {
    case 'low':
      return 'bg-success text-success-content border-success';
    case 'intermediate':
      return 'bg-warning text-warning-content border-warning';
    case 'clinical-only':
      return 'bg-warning text-warning-content border-warning';
    case 'high':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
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
    case 'gastroenterologist':
      return 'Gastroenterologist';
    case 'endoscopist':
      return 'Endoscopist';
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
      return 'Acute / gastroenterology ward';
    case 'endoscopy-unit':
      return 'Endoscopy unit';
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

/** Comorbidity label. */
export function comorbidityLabel(value: Comorbidity): string {
  switch (value) {
    case 'none':
      return 'No major comorbidity';
    case 'major':
      return 'Cardiac failure, ischaemic heart disease, or any major comorbidity';
    case 'severe':
      return 'Renal failure, liver failure, or disseminated malignancy';
    default:
      return '';
  }
}

/** Endoscopy-performed label. */
export function endoscopyPerformedLabel(value: YesNo): string {
  switch (value) {
    case 'yes':
      return 'Endoscopy performed';
    case 'no':
      return 'Endoscopy not yet performed';
    default:
      return '';
  }
}

/** Endoscopic-diagnosis label. */
export function diagnosisLabel(value: Diagnosis): string {
  switch (value) {
    case 'mallory-weiss-or-none':
      return 'Mallory-Weiss tear or no lesion / no stigmata';
    case 'all-other':
      return 'All other diagnoses';
    case 'upper-gi-malignancy':
      return 'Malignancy of the upper GI tract';
    default:
      return '';
  }
}

/** Stigmata-of-recent-haemorrhage label. */
export function stigmataLabel(value: Stigmata): string {
  switch (value) {
    case 'none-or-dark-spot':
      return 'None, or dark spot only';
    case 'high-risk':
      return 'Blood, adherent clot, or visible / spurting vessel';
    default:
      return '';
  }
}

/** Human label for the derived shock band (0/1/2 points). */
export function shockLabel(points: 0 | 1 | 2): string {
  switch (points) {
    case 2:
      return 'Hypotension (systolic BP < 100 mmHg)';
    case 1:
      return 'Tachycardia (heart rate >= 100 bpm)';
    case 0:
      return 'No shock';
    default:
      return '';
  }
}
