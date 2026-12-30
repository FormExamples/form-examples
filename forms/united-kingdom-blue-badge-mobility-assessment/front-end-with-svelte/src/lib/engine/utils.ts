export const BAND_LABELS: Record<string, string> = {
  'eligible-for-blue-badge': 'Eligible for Blue Badge',
  'expert-mobility-assessment-needed': 'Independent Mobility Assessment Needed',
  'does-not-meet-criteria': 'Does Not Meet Criteria'
};

export const BAND_COLORS: Record<string, string> = {
  'eligible-for-blue-badge': 'border-success bg-success/10 text-base-content',
  'expert-mobility-assessment-needed': 'border-warning bg-warning/10 text-base-content',
  'does-not-meet-criteria': 'border-error bg-error/10 text-base-content'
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
