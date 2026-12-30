export const BAND_LABELS: Record<string, string> = {
  'normal-or-mild': 'Normal / Mild (>=60 mL/min)',
  'moderate-impairment': 'Moderate (30\u201359 mL/min)',
  'severe-impairment': 'Severe (15\u201329 mL/min)',
  'kidney-failure': 'Kidney Failure (<15 mL/min)'
};

export const BAND_COLORS: Record<string, string> = {
  'normal-or-mild': 'border-success bg-success/10 text-base-content',
  'moderate-impairment': 'border-warning bg-warning/10 text-base-content',
  'severe-impairment': 'border-error bg-error/10 text-base-content',
  'kidney-failure': 'border-error bg-error/20 text-base-content'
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
