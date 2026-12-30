export const BAND_LABELS: Record<string, string> = {
  'normal-abpi': 'Normal (0.90\u20131.30)',
  'mild-moderate-pad': 'Mild\u2013Moderate PAD (0.50\u20130.89)',
  'severe-pad-cli': 'Severe PAD / CLI (<0.50)',
  'non-compressible-calcified': 'Non-Compressible (>1.30)'
};

export const BAND_COLORS: Record<string, string> = {
  'normal-abpi': 'border-success bg-success/10 text-base-content',
  'mild-moderate-pad': 'border-warning bg-warning/10 text-base-content',
  'severe-pad-cli': 'border-error bg-error/10 text-base-content',
  'non-compressible-calcified': 'border-error bg-error/10 text-base-content'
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
