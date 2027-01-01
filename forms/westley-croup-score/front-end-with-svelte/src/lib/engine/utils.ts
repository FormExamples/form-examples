export const BAND_LABELS: Record<string, string> = {
  'mild-croup': 'Mild Croup (0\u20132)',
  'moderate-croup': 'Moderate Croup (3\u20135)',
  'severe-croup': 'Severe Croup (6\u201311)',
  'impending-respiratory-failure': 'Impending Respiratory Failure (12\u201317 or danger sign)'
};

export const BAND_COLORS: Record<string, string> = {
  'mild-croup': 'border-success bg-success/10 text-base-content',
  'moderate-croup': 'border-warning bg-warning/10 text-base-content',
  'severe-croup': 'border-error bg-error/10 text-base-content',
  'impending-respiratory-failure': 'border-error bg-error/20 text-base-content'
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
