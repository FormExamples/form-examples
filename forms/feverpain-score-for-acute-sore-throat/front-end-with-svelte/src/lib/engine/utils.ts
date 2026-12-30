export const BAND_LABELS: Record<string, string> = {
  'low-likelihood-no-antibiotic': 'Low (0\u20131) \u2014 No Antibiotic',
  'intermediate-backup-antibiotic': 'Intermediate (2\u20133) \u2014 Back-up Rx',
  'high-likelihood-immediate-or-backup-abx': 'High (4\u20135) \u2014 Immediate / Back-up Rx'
};

export const BAND_COLORS: Record<string, string> = {
  'low-likelihood-no-antibiotic': 'border-success bg-success/10 text-base-content',
  'intermediate-backup-antibiotic': 'border-warning bg-warning/10 text-base-content',
  'high-likelihood-immediate-or-backup-abx': 'border-error bg-error/10 text-base-content'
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
