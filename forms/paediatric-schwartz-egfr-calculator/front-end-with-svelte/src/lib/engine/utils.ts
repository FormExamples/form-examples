export const BAND_LABELS: Record<string, string> = {
  'kdigo-g1-normal-paediatric': 'G1 Normal (>=90)',
  'kdigo-g2-mildly-decreased': 'G2 Mildly Decreased (60\u201389)',
  'kdigo-g3-moderate-ckd': 'G3 Moderate CKD (30\u201359)',
  'kdigo-g4-g5-severe-ckd': 'G4\u2013G5 Severe CKD (<30)'
};

export const BAND_COLORS: Record<string, string> = {
  'kdigo-g1-normal-paediatric': 'border-success bg-success/10 text-base-content',
  'kdigo-g2-mildly-decreased': 'border-success bg-success/10 text-base-content',
  'kdigo-g3-moderate-ckd': 'border-warning bg-warning/10 text-base-content',
  'kdigo-g4-g5-severe-ckd': 'border-error bg-error/10 text-base-content'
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
