export const BAND_LABELS: Record<string, string> = {
  'light-recovery-rehab-zone': 'Light / Rehab (<40% HRR)',
  'moderate-aerobic-zone': 'Moderate Aerobic (40\u201359% HRR)',
  'vigorous-anaerobic-zone': 'Vigorous / Threshold (>=60% HRR)'
};

export const BAND_COLORS: Record<string, string> = {
  'light-recovery-rehab-zone': 'border-success bg-success/10 text-base-content',
  'moderate-aerobic-zone': 'border-success bg-success/10 text-base-content',
  'vigorous-anaerobic-zone': 'border-warning bg-warning/10 text-base-content'
};

export function bandLabel(band: string, complete = true): string {
  if (!band) return complete ? 'Not classified' : 'Incomplete';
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
