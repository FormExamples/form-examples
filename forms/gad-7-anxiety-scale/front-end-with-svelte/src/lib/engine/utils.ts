export const BAND_LABELS: Record<string, string> = {
  'minimal-anxiety': 'Minimal (0\u20134)',
  'mild-anxiety': 'Mild (5\u20139)',
  'moderate-anxiety': 'Moderate (10\u201314)',
  'severe-anxiety': 'Severe (15\u201321)'
};

export const BAND_COLORS: Record<string, string> = {
  'minimal-anxiety': 'border-success bg-success/10 text-base-content',
  'mild-anxiety': 'border-success bg-success/10 text-base-content',
  'moderate-anxiety': 'border-warning bg-warning/10 text-base-content',
  'severe-anxiety': 'border-error bg-error/10 text-base-content'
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
