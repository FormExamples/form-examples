export const BAND_LABELS: Record<string, string> = {
  'normal-mood': 'Normal (0\u20134)',
  'mild-depression-likely': 'Mild Depression Suggested (5\u20138)',
  'moderate-depression-likely': 'Moderate Depression (9\u201311)',
  'severe-depression-likely': 'Severe Depression (12\u201315)'
};

export const BAND_COLORS: Record<string, string> = {
  'normal-mood': 'border-success bg-success/10 text-base-content',
  'mild-depression-likely': 'border-warning bg-warning/10 text-base-content',
  'moderate-depression-likely': 'border-error bg-error/10 text-base-content',
  'severe-depression-likely': 'border-error bg-error/20 text-base-content'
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
