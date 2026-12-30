export const BAND_LABELS: Record<string, string> = {
  'no-comorbidity': 'No Comorbidity (0)',
  'mild-comorbidity': 'Mild (1\u20132)',
  'moderate-high-comorbidity': 'Moderate\u2013High (3\u20134)',
  'very-high-comorbidity': 'Very High (>=5)'
};

export const BAND_COLORS: Record<string, string> = {
  'no-comorbidity': 'border-success bg-success/10 text-base-content',
  'mild-comorbidity': 'border-success bg-success/10 text-base-content',
  'moderate-high-comorbidity': 'border-warning bg-warning/10 text-base-content',
  'very-high-comorbidity': 'border-error bg-error/10 text-base-content'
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
