export const BAND_LABELS: Record<string, string> = {
  'low-or-no-exposure': 'Low / No Exposure (<10 PY)',
  'moderate-heavy-exposure': 'Moderate\u2013Heavy Exposure',
  'ldct-screening-eligible': 'LDCT Lung Screening Eligible'
};

export const BAND_COLORS: Record<string, string> = {
  'low-or-no-exposure': 'border-success bg-success/10 text-base-content',
  'moderate-heavy-exposure': 'border-warning bg-warning/10 text-base-content',
  'ldct-screening-eligible': 'border-error bg-error/10 text-base-content'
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
