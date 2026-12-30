export const BAND_LABELS: Record<string, string> = {
  'dols-not-triggered-review-restrictions': 'DoLS Not Triggered',
  'standard-dols-request-required': 'Submit Standard DoLS Form 1',
  'urgent-and-standard-dols-required': 'Grant 7-Day Urgent + Standard DoLS'
};

export const BAND_COLORS: Record<string, string> = {
  'dols-not-triggered-review-restrictions': 'border-success bg-success/10 text-base-content',
  'standard-dols-request-required': 'border-warning bg-warning/10 text-base-content',
  'urgent-and-standard-dols-required': 'border-error bg-error/10 text-base-content'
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
