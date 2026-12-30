export const BAND_LABELS: Record<string, string> = {
  'low-fall-risk': 'Low Fall Risk (0\u201324)',
  'moderate-fall-risk': 'Moderate Fall Risk (25\u201344)',
  'high-fall-risk': 'High Fall Risk (>=45)'
};

export const BAND_COLORS: Record<string, string> = {
  'low-fall-risk': 'border-success bg-success/10 text-base-content',
  'moderate-fall-risk': 'border-warning bg-warning/10 text-base-content',
  'high-fall-risk': 'border-error bg-error/10 text-base-content'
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
