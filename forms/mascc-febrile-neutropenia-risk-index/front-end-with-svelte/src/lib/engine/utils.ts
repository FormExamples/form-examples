export const BAND_LABELS: Record<string, string> = {
  'low-risk-outpatient-eligible': 'Low Risk (>=21) \u2014 Outpatient Eligible',
  'high-risk-inpatient-iv-therapy': 'High Risk (15\u201320) \u2014 Inpatient IV',
  'very-high-risk-critical-care': 'Very High Risk (<15) \u2014 Urgent ICU Outreach'
};

export const BAND_COLORS: Record<string, string> = {
  'low-risk-outpatient-eligible': 'border-success bg-success/10 text-base-content',
  'high-risk-inpatient-iv-therapy': 'border-error bg-error/10 text-base-content',
  'very-high-risk-critical-care': 'border-error bg-error/20 text-base-content'
};

export function bandLabel(band: string, complete = true): string {
  if (!band) return 'Incomplete';
  const label = BAND_LABELS[band] ?? band;
  return complete ? label : `${label} (provisional)`;
}

export function bandColor(band: string): string {
  if (!band) return 'border-warning bg-warning/10 text-base-content';
  return BAND_COLORS[band] ?? 'border-info bg-info/10 text-base-content';
}

export function priorityLabel(priority: string): string {
  if (priority === 'critical') return 'Critical';
  if (priority === 'high') return 'High';
  if (priority === 'medium') return 'Medium';
  return 'Low';
}

export function priorityColor(priority: string): string {
  if (priority === 'critical' || priority === 'high') return 'border-error bg-error/10';
  if (priority === 'medium') return 'border-warning bg-warning/10';
  return 'border-info bg-info/10';
}
