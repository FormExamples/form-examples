export const BAND_LABELS: Record<string, string> = {
  'normotensive-hbpm': 'Normotensive (<135/85)',
  'stage-1-hypertension': 'Stage 1 Hypertension (135/85\u2013149/94)',
  'stage-2-hypertension': 'Stage 2 Hypertension (>=150/95)',
  'severe-hypertension-same-day-review': 'Severe Hypertension (>=180/120)'
};

export const BAND_COLORS: Record<string, string> = {
  'normotensive-hbpm': 'border-success bg-success/10 text-base-content',
  'stage-1-hypertension': 'border-warning bg-warning/10 text-base-content',
  'stage-2-hypertension': 'border-error bg-error/10 text-base-content',
  'severe-hypertension-same-day-review': 'border-error bg-error/20 text-base-content'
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
