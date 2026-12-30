export const BAND_LABELS: Record<string, string> = {
  'no-significant-pain': 'No Significant Pain (0\u20132)',
  'significant-pain': 'Significant Pain (3\u20134)',
  'severe-pain': 'Severe Pain (5\u20138)'
};

export const BAND_COLORS: Record<string, string> = {
  'no-significant-pain': 'border-success bg-success/10 text-base-content',
  'significant-pain': 'border-warning bg-warning/10 text-base-content',
  'severe-pain': 'border-error bg-error/10 text-base-content'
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
