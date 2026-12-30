export const BAND_LABELS: Record<string, string> = {
  'low-lrinec-does-not-exclude': 'Low LRINEC (<=5 \u2014 Does Not Exclude)',
  'intermediate-risk-surgical-review': 'Intermediate (6\u20137) \u2014 Surgical Review',
  'high-risk-urgent-debridement': 'High (>=8) \u2014 Emergency Surgery'
};

export const BAND_COLORS: Record<string, string> = {
  'low-lrinec-does-not-exclude': 'border-success bg-success/10 text-base-content',
  'intermediate-risk-surgical-review': 'border-warning bg-warning/10 text-base-content',
  'high-risk-urgent-debridement': 'border-error bg-error/10 text-base-content'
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
