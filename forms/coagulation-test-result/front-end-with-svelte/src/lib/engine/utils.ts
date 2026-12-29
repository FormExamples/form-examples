import type {
  CoagulationResult,
  ResultClassification,
  AbnormalitySeverity,
  FollowUpUrgency,
  OverallResultStatus,
  ReportStatus
} from './types';

// ──────────────────────────────────────────────
// Critical-value and abnormality predicates
// ──────────────────────────────────────────────

// Limits match sql/04_create_table_coagulation_test_result.sql.
const limits = {
  prothrombinTimeSeconds: 300,
  inr: 50,
  activatedPartialThromboplastinTimeSeconds: 300,
  apttRatio: 50,
  fibrinogenGL: 50,
  dDimer: 1000000,
  thrombinTimeSeconds: 300
};
const assays = Object.keys(limits) as (keyof typeof limits)[];

export function recorded(value: unknown) {
  return typeof value === 'string' && value.trim() !== '';
}

export function validAssay<K extends keyof typeof limits>(
  r: CoagulationResult,
  key: K
): r is CoagulationResult & Record<K, number> {
  const value = r[key];
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= limits[key];
}

export function invalidAssays(r: CoagulationResult) {
  return assays.filter((key) => {
    const value: unknown = r[key];
    if (value == null || (typeof value === 'string' && !recorded(value))) return false;
    return !validAssay(r, key);
  });
}

export function hasAnyResultValue(r: CoagulationResult) {
  return assays.some((key) => validAssay(r, key)) || recorded(r.factorAssays);
}

function prolongedAptt(r: CoagulationResult) {
  return (
    (validAssay(r, 'activatedPartialThromboplastinTimeSeconds') &&
      r.activatedPartialThromboplastinTimeSeconds > 40) ||
    (validAssay(r, 'apttRatio') && r.apttRatio > 1.2)
  );
}

function otherAbnormality(r: CoagulationResult) {
  return (
    (validAssay(r, 'prothrombinTimeSeconds') && r.prothrombinTimeSeconds > 14) ||
    (validAssay(r, 'inr') && r.inr > 1.2) ||
    (validAssay(r, 'fibrinogenGL') && (r.fibrinogenGL < 2 || r.fibrinogenGL > 4)) ||
    (validAssay(r, 'dDimer') && r.dDimer >= 500) ||
    (validAssay(r, 'thrombinTimeSeconds') && r.thrombinTimeSeconds > 20)
  );
}

export function hasAnyAbnormalValue(r: CoagulationResult) {
  return prolongedAptt(r) || otherAbnormality(r);
}

export function hasIsolatedApttProlongation(r: CoagulationResult) {
  return (
    prolongedAptt(r) &&
    validAssay(r, 'prothrombinTimeSeconds') &&
    r.prothrombinTimeSeconds > 0 &&
    !otherAbnormality(r) &&
    invalidAssays(r).length === 0
  );
}

export function hasDicPicture(r: CoagulationResult) {
  return (
    validAssay(r, 'fibrinogenGL') &&
    r.fibrinogenGL < 1.5 &&
    validAssay(r, 'dDimer') &&
    r.dDimer >= 500 &&
    ((validAssay(r, 'prothrombinTimeSeconds') && r.prothrombinTimeSeconds > 14) ||
      (validAssay(r, 'activatedPartialThromboplastinTimeSeconds') &&
        r.activatedPartialThromboplastinTimeSeconds > 40))
  );
}

export function hasCriticalValue(r: CoagulationResult) {
  return (
    r.criticalValuePresent === true ||
    r.overallResultStatus === 'critical' ||
    (validAssay(r, 'inr') && r.inr > 8) ||
    (validAssay(r, 'fibrinogenGL') && r.fibrinogenGL < 1) ||
    hasDicPicture(r)
  );
}

/** Whether the specimen condition compromises interpretation. */
export function hasSpecimenQualityIssue(r: CoagulationResult): boolean {
  return (
    r.specimenCondition === 'clotted' ||
    r.specimenCondition === 'underfilled' ||
    r.specimenCondition === 'haemolysed' ||
    r.specimenCondition === 'insufficient'
  );
}

// ──────────────────────────────────────────────
// Display labels
// ──────────────────────────────────────────────

/** Axis A result-classification display label. */
export function resultClassificationLabel(value: string): string {
  switch (value) {
    case 'normal':
      return 'Normal';
    case 'abnormal':
      return 'Abnormal';
    case 'critical':
      return 'Critical';
    case 'inconclusive':
      return 'Inconclusive';
    default:
      return 'Incomplete';
  }
}

/** Axis B abnormality-severity display label. */
export function abnormalitySeverityLabel(value: string): string {
  switch (value) {
    case 'none':
      return 'None';
    case 'minor':
      return 'Minor';
    case 'moderate':
      return 'Moderate';
    case 'major':
      return 'Major';
    default:
      return 'Incomplete';
  }
}

/** Axis D follow-up-urgency display label. */
export function followUpUrgencyLabel(value: string): string {
  switch (value) {
    case 'routine':
      return 'Routine';
    case 'recommended':
      return 'Recommended';
    case 'urgent':
      return 'Urgent';
    case 'critical-alert':
      return 'Critical alert';
    default:
      return 'Incomplete';
  }
}

/** Human-readable overall-result-status label. */
export function overallResultStatusLabel(value: OverallResultStatus | string): string {
  switch (value) {
    case 'normal':
      return 'Normal';
    case 'abnormal':
      return 'Abnormal';
    case 'critical':
      return 'Critical';
    default:
      return 'Unspecified';
  }
}

/** Human-readable report-status label. */
export function reportStatusLabel(value: ReportStatus | string): string {
  switch (value) {
    case 'preliminary':
      return 'Preliminary';
    case 'final':
      return 'Final';
    case 'amended':
      return 'Amended';
    case 'cancelled':
      return 'Cancelled';
    default:
      return 'Unspecified';
  }
}

// ──────────────────────────────────────────────
// Display colours (Tailwind utility classes)
// ──────────────────────────────────────────────

/** Axis A result-classification badge colour. */
export function resultClassificationColor(value: ResultClassification | string): string {
  switch (value) {
    case 'normal':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'abnormal':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'critical':
      return 'bg-red-100 text-red-800 border-red-300';
    case 'inconclusive':
      return 'bg-gray-100 text-gray-700 border-gray-300';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300';
  }
}

/** Axis B abnormality-severity badge colour. */
export function abnormalitySeverityColor(value: AbnormalitySeverity | string): string {
  switch (value) {
    case 'none':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'minor':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'moderate':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'major':
      return 'bg-red-100 text-red-800 border-red-300';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300';
  }
}

/** Axis D follow-up-urgency badge colour. */
export function followUpUrgencyColor(value: FollowUpUrgency | string): string {
  switch (value) {
    case 'routine':
      return 'bg-green-100 text-green-800 border-green-300';
    case 'recommended':
      return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'urgent':
      return 'bg-orange-100 text-orange-800 border-orange-300';
    case 'critical-alert':
      return 'bg-red-100 text-red-800 border-red-300';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300';
  }
}

/** Flag-priority badge colour. */
export function priorityColor(value: string): string {
  switch (value) {
    case 'high':
      return 'bg-red-100 text-red-800 border-red-300';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    case 'low':
      return 'bg-gray-100 text-gray-700 border-gray-300';
    default:
      return 'bg-gray-100 text-gray-700 border-gray-300';
  }
}
