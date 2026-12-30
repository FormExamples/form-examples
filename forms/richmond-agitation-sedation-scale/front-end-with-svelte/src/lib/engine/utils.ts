export const BAND_LABELS: Record<string, string> = {
  'target-alert-or-light-sedation': 'Target Alert / Light Sedation (-2 to 0)',
  restless: 'Restless (+1)',
  'moderate-to-deep-sedation': 'Moderate to Deep Sedation (-3 to -4)',
  'agitated-or-combative': 'Agitated / Combative (+2 to +4)',
  unarousable: 'Unarousable (-5)'
};

export const BAND_COLORS: Record<string, string> = {
  'target-alert-or-light-sedation': 'border-success bg-success/10 text-base-content',
  restless: 'border-warning bg-warning/10 text-base-content',
  'moderate-to-deep-sedation': 'border-warning bg-warning/10 text-base-content',
  'agitated-or-combative': 'border-error bg-error/10 text-base-content',
  unarousable: 'border-error bg-error/20 text-base-content'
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
