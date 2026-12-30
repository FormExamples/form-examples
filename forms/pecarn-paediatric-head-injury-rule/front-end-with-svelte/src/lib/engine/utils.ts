export const BAND_LABELS: Record<string, string> = {
  'very-low-risk-no-ct': 'Very Low Risk (No CT)',
  'intermediate-obs-or-ct': 'Intermediate (Observe vs CT)',
  'high-risk-ct-recommended': 'High Risk (CT Recommended)'
};

export const BAND_COLORS: Record<string, string> = {
  'very-low-risk-no-ct': 'border-success bg-success/10 text-base-content',
  'intermediate-obs-or-ct': 'border-warning bg-warning/10 text-base-content',
  'high-risk-ct-recommended': 'border-error bg-error/10 text-base-content'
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
