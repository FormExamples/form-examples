export const BAND_LABELS: Record<string, string> = {
  'low-risk': 'Low Risk (<7)',
  'slightly-elevated': 'Slightly Elevated (7\u201311)',
  'moderate-risk': 'Moderate Risk (12\u201314)',
  'high-risk': 'High Risk (15\u201320)',
  'very-high-risk': 'Very High Risk (>20)'
};

export const BAND_COLORS: Record<string, string> = {
  'low-risk': 'border-success bg-success/10 text-base-content',
  'slightly-elevated': 'border-info bg-info/10 text-base-content',
  'moderate-risk': 'border-warning bg-warning/10 text-base-content',
  'high-risk': 'border-error bg-error/10 text-base-content',
  'very-high-risk': 'border-error bg-error/20 text-base-content'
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
