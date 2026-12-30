export const BAND_LABELS: Record<string, string> = {
  'no-safeguarding-action': 'No Safeguarding Action',
  'early-help-and-support': 'Early Help / Care Support',
  'section-42-referral': 'Statutory s.42 Referral',
  'immediate-emergency': 'Immediate Emergency (999 + s.42)'
};

export const BAND_COLORS: Record<string, string> = {
  'no-safeguarding-action': 'border-success bg-success/10 text-base-content',
  'early-help-and-support': 'border-warning bg-warning/10 text-base-content',
  'section-42-referral': 'border-error bg-error/10 text-base-content',
  'immediate-emergency': 'border-error bg-error/20 text-base-content'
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
