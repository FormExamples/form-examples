export const BAND_LABELS: Record<string, string> = {
  'valid-full-code': 'Valid \u2014 Full Code / Full Treatment',
  'valid-dnr-order': 'Valid \u2014 DNR Portable Order',
  'invalid-conflict-or-unsigned': 'Invalid \u2014 Conflict or Unsigned'
};

export const BAND_COLORS: Record<string, string> = {
  'valid-full-code': 'border-success bg-success/10 text-base-content',
  'valid-dnr-order': 'border-info bg-info/10 text-base-content',
  'invalid-conflict-or-unsigned': 'border-error bg-error/10 text-base-content'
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
