export const BAND_LABELS: Record<string, string> = {
  'non-severe-alcoholic-hepatitis': 'Non-Severe (mDF < 32)',
  'severe-alcoholic-hepatitis': 'Severe Alcoholic Hepatitis (mDF >= 32)'
};

export const BAND_COLORS: Record<string, string> = {
  'non-severe-alcoholic-hepatitis': 'border-success bg-success/10 text-base-content',
  'severe-alcoholic-hepatitis': 'border-error bg-error/10 text-base-content'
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
