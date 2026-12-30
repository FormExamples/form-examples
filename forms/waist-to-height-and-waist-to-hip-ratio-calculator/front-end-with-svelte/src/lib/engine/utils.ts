export const BAND_LABELS: Record<string, string> = {
  'healthy-central-adiposity': 'Healthy (<0.50)',
  'increased-central-adiposity': 'Increased Risk (0.50\u20130.59)',
  'high-central-adiposity': 'High Central Adiposity (>=0.60)'
};

export const BAND_COLORS: Record<string, string> = {
  'healthy-central-adiposity': 'border-success bg-success/10 text-base-content',
  'increased-central-adiposity': 'border-warning bg-warning/10 text-base-content',
  'high-central-adiposity': 'border-error bg-error/10 text-base-content'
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
