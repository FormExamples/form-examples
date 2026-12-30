export const BAND_LABELS: Record<string, string> = {
  'no-active-withdrawal': 'No Withdrawal (0\u20134)',
  'mild-withdrawal': 'Mild (5\u201312)',
  'moderate-withdrawal': 'Moderate (13\u201324)',
  'moderately-severe': 'Moderately Severe (25\u201336)',
  'severe-withdrawal': 'Severe (>36)'
};

export const BAND_COLORS: Record<string, string> = {
  'no-active-withdrawal': 'border-success bg-success/10 text-base-content',
  'mild-withdrawal': 'border-info bg-info/10 text-base-content',
  'moderate-withdrawal': 'border-warning bg-warning/10 text-base-content',
  'moderately-severe': 'border-error bg-error/10 text-base-content',
  'severe-withdrawal': 'border-error bg-error/20 text-base-content'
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
