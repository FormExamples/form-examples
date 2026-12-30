export const BAND_LABELS: Record<string, string> = {
  'normal-anc': 'Normal (>=1.5 \u00d710\u2079/L)',
  'mild-neutropenia': 'Mild Neutropenia (1.0\u20131.49)',
  'moderate-neutropenia': 'Moderate Neutropenia (0.5\u20130.99)',
  'severe-neutropenia': 'Severe Neutropenia (<0.5)'
};

export const BAND_COLORS: Record<string, string> = {
  'normal-anc': 'border-success bg-success/10 text-base-content',
  'mild-neutropenia': 'border-warning bg-warning/10 text-base-content',
  'moderate-neutropenia': 'border-error bg-error/10 text-base-content',
  'severe-neutropenia': 'border-error bg-error/20 text-base-content'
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
