import type {
  HolterMonitorResult,
  ResultClassification,
  AbnormalitySeverity,
  FollowUpUrgency,
  MonitorType,
  ReportStatus
} from './types';

// ──────────────────────────────────────────────
// Structured-findings predicates
// ──────────────────────────────────────────────

/** A "fast atrial fibrillation" threshold: AF with a high maximum ventricular rate. */
export const FAST_AF_MAX_HR_BPM = 150;

/** A clinically-significant pause threshold in seconds. */
export const SIGNIFICANT_PAUSE_SECONDS = 3;

/**
 * A critical rhythm finding (ventricular tachycardia, a pause > 3 seconds,
 * high-grade AV block, or fast atrial fibrillation) auto-escalates Axis D to
 * critical-alert. Mirrors the back-end invariant.
 */
export function hasCriticalFinding(r: HolterMonitorResult): boolean {
  return (
    r.ventricularTachycardia ||
    r.highGradeAvBlock ||
    hasSignificantPause(r) ||
    hasFastAtrialFibrillation(r)
  );
}

/** Whether a clinically-significant pause (> 3 seconds) is present. */
export function hasSignificantPause(r: HolterMonitorResult): boolean {
  return (
    r.significantPauses ||
    (r.longestPauseSeconds !== null && r.longestPauseSeconds > SIGNIFICANT_PAUSE_SECONDS)
  );
}

/** Whether atrial fibrillation with a fast ventricular response is present. */
export function hasFastAtrialFibrillation(r: HolterMonitorResult): boolean {
  return (
    r.atrialFibrillationDetected &&
    r.maximumHeartRateBpm !== null &&
    r.maximumHeartRateBpm >= FAST_AF_MAX_HR_BPM
  );
}

/** Whether an analysed-recording percentage is a valid number in 0..100. */
export function hasValidAnalysedPercent(v: number | null | undefined): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;
}

/** Whether a heart-rate measurement is a valid positive bpm value (1..400). */
export function hasValidHeartRate(v: number | null | undefined): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 400;
}

/** Whether any structured abnormal finding is present. */
export function hasAnyAbnormalFinding(r: HolterMonitorResult): boolean {
  return (
    r.atrialFibrillationDetected ||
    r.predominantRhythm === 'atrial-fibrillation' ||
    r.significantPauses ||
    r.ventricularTachycardia ||
    r.supraventricularTachycardia ||
    r.highGradeAvBlock ||
    r.symptomRhythmCorrelation ||
    hasSignificantPause(r) ||
    hasHighEctopyBurden(r)
  );
}

/** Whether the ventricular ectopic burden is high (>= 10 %). */
export function hasHighEctopyBurden(r: HolterMonitorResult): boolean {
  return r.ventricularEctopicPercent !== null && r.ventricularEctopicPercent >= 10;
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

/** Human-readable monitor-type label. */
export function monitorTypeLabel(value: MonitorType | string): string {
  switch (value) {
    case '24-hour':
      return '24-hour';
    case '48-hour':
      return '48-hour';
    case '7-day':
      return '7-day';
    case '14-day':
      return '14-day';
    case 'event-recorder':
      return 'Event recorder';
    case 'implantable-loop-recorder':
      return 'Implantable loop recorder';
    case 'other':
      return 'Other';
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
