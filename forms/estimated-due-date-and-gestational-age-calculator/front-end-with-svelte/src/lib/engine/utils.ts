export const BAND_LABELS: Record<string, string> = {
  'first-trimester': 'First Trimester (<14w)',
  'second-trimester': 'Second Trimester (14\u201327w)',
  'third-trimester': 'Third Trimester (28\u201336w)',
  'term-pregnancy': 'Term (37\u201340w)',
  'post-term-induction-review': 'Late / Post-Term (>=41w)'
};

export const BAND_COLORS: Record<string, string> = {
  'first-trimester': 'border-success bg-success/10 text-base-content',
  'second-trimester': 'border-success bg-success/10 text-base-content',
  'third-trimester': 'border-success bg-success/10 text-base-content',
  'term-pregnancy': 'border-success bg-success/10 text-base-content',
  'post-term-induction-review': 'border-error bg-error/10 text-base-content'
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
