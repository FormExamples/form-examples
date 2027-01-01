export const BAND_LABELS: Record<string, string> = {
  'no-free-water-deficit': 'No Free Water Deficit (Na <=145)',
  'mild-moderate-hypernatraemia': 'Mild\u2013Moderate Hypernatraemia (146\u2013154)',
  'severe-hypernatraemia': 'Severe Hypernatraemia (>=155)'
};

export const BAND_COLORS: Record<string, string> = {
  'no-free-water-deficit': 'border-success bg-success/10 text-base-content',
  'mild-moderate-hypernatraemia': 'border-warning bg-warning/10 text-base-content',
  'severe-hypernatraemia': 'border-error bg-error/10 text-base-content'
};

export function bandLabel(band: string, complete = true): string {
  if (!band) return complete ? 'Not classified' : 'Incomplete';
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
