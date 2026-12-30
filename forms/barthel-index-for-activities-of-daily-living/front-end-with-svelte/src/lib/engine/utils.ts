export const BAND_LABELS: Record<string, string> = {
  'slight-or-independent': 'Independent / Slight (91\u2013100)',
  'moderate-dependency': 'Moderate Dependency (61\u201390)',
  'severe-dependency': 'Severe Dependency (21\u201360)',
  'total-dependency': 'Total Dependency (0\u201320)'
};

export const BAND_COLORS: Record<string, string> = {
  'slight-or-independent': 'border-success bg-success/10 text-base-content',
  'moderate-dependency': 'border-warning bg-warning/10 text-base-content',
  'severe-dependency': 'border-error bg-error/10 text-base-content',
  'total-dependency': 'border-error bg-error/20 text-base-content'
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
