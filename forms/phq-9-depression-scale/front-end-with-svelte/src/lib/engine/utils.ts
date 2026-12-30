export const BAND_LABELS: Record<string, string> = {
  'minimal-depression': 'Minimal (0\u20134)',
  'mild-depression': 'Mild (5\u20139)',
  'moderate-depression': 'Moderate (10\u201314)',
  'moderately-severe-depression': 'Moderately Severe (15\u201319)',
  'severe-depression': 'Severe (20\u201327)'
};

export const BAND_COLORS: Record<string, string> = {
  'minimal-depression': 'border-success bg-success/10 text-base-content',
  'mild-depression': 'border-success bg-success/10 text-base-content',
  'moderate-depression': 'border-warning bg-warning/10 text-base-content',
  'moderately-severe-depression': 'border-error bg-error/10 text-base-content',
  'severe-depression': 'border-error bg-error/20 text-base-content'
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
