export const BAND_LABELS: Record<string, string> = {
  'low-risk-drinking': 'Low Risk (0\u20137)',
  'increasing-risk-hazardous': 'Increasing Risk (8\u201315)',
  'higher-risk-harmful': 'Higher Risk / Harmful (16\u201319)',
  'possible-alcohol-dependence': 'Possible Dependence (20\u201340)'
};

export const BAND_COLORS: Record<string, string> = {
  'low-risk-drinking': 'border-success bg-success/10 text-base-content',
  'increasing-risk-hazardous': 'border-warning bg-warning/10 text-base-content',
  'higher-risk-harmful': 'border-error bg-error/10 text-base-content',
  'possible-alcohol-dependence': 'border-error bg-error/20 text-base-content'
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
