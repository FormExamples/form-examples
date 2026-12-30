export const BAND_LABELS: Record<string, string> = {
  remission: 'Remission (<2.6)',
  'low-disease-activity': 'Low Activity (2.6\u20133.2)',
  'moderate-disease-activity': 'Moderate Activity (>3.2\u20135.1)',
  'high-disease-activity': 'High Activity (>5.1)'
};

export const BAND_COLORS: Record<string, string> = {
  remission: 'border-success bg-success/10 text-base-content',
  'low-disease-activity': 'border-success bg-success/10 text-base-content',
  'moderate-disease-activity': 'border-warning bg-warning/10 text-base-content',
  'high-disease-activity': 'border-error bg-error/10 text-base-content'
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
