export const BAND_LABELS: Record<string, string> = {
  'low-probability-fibrosis': 'Low Fibrosis Risk (APRI 0.50 or below)',
  'indeterminate-fibrosis': 'Indeterminate (not used since WHO 2024)',
  'significant-fibrosis-likely': 'Significant Fibrosis (above 0.50, up to 1.00)',
  'high-probability-cirrhosis': 'High Probability Cirrhosis (above 1.00)'
};

export const BAND_COLORS: Record<string, string> = {
  'low-probability-fibrosis': 'border-success bg-success/10 text-base-content',
  'indeterminate-fibrosis': 'border-warning bg-warning/10 text-base-content',
  'significant-fibrosis-likely': 'border-error bg-error/10 text-base-content',
  'high-probability-cirrhosis': 'border-error bg-error/20 text-base-content'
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
