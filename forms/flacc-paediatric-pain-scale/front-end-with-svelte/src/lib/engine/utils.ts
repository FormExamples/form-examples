export const BAND_LABELS: Record<string, string> = {
  'relaxed-comfortable': 'Relaxed / Comfortable (0)',
  'mild-discomfort': 'Mild Discomfort (1\u20133)',
  'moderate-pain': 'Moderate Pain (4\u20136)',
  'severe-discomfort': 'Severe Pain (7\u201310)'
};

export const BAND_COLORS: Record<string, string> = {
  'relaxed-comfortable': 'border-success bg-success/10 text-base-content',
  'mild-discomfort': 'border-info bg-info/10 text-base-content',
  'moderate-pain': 'border-warning bg-warning/10 text-base-content',
  'severe-discomfort': 'border-error bg-error/10 text-base-content'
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
