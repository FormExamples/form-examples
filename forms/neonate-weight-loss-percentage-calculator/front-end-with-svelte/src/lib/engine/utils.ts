export const BAND_LABELS: Record<string, string> = {
  'expected-physiological-range': 'Expected Range (<7.0%)',
  'borderline-feeding-review-7-to-9-9': 'Feeding Review (7.0\u20139.9%)',
  'significant-weight-loss-10-to-11-9': 'Significant Loss (10.0\u201311.9%)',
  'critical-weight-loss-12-plus': 'Critical Weight Loss (>=12.0%)'
};

export const BAND_COLORS: Record<string, string> = {
  'expected-physiological-range': 'border-success bg-success/10 text-base-content',
  'borderline-feeding-review-7-to-9-9': 'border-warning bg-warning/10 text-base-content',
  'significant-weight-loss-10-to-11-9': 'border-error bg-error/10 text-base-content',
  'critical-weight-loss-12-plus': 'border-error bg-error/20 text-base-content'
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
