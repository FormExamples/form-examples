export const BAND_LABELS: Record<string, string> = {
  'normal-insulin-sensitivity': 'Normal Sensitivity (<1.9)',
  'early-insulin-resistance': 'Early Resistance (1.9\u20132.89)',
  'significant-insulin-resistance': 'Significant Resistance (>=2.9)',
  'non-fasting-repeat-required': 'Invalid \u2014 Non-Fasting Sample'
};

export const BAND_COLORS: Record<string, string> = {
  'normal-insulin-sensitivity': 'border-success bg-success/10 text-base-content',
  'early-insulin-resistance': 'border-warning bg-warning/10 text-base-content',
  'significant-insulin-resistance': 'border-error bg-error/10 text-base-content',
  'non-fasting-repeat-required': 'border-error bg-error/10 text-base-content'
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
