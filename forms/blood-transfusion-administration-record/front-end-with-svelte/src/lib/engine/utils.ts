export const BAND_LABELS: Record<string, string> = {
  'safe-completed': 'Safe / Completed',
  'pause-clinical-review': 'Pause \u2014 Clinical Review',
  'do-not-transfuse': 'DO NOT TRANSFUSE (Check Failed)',
  'stop-emergency-reaction': 'STOP \u2014 Emergency Reaction'
};

export const BAND_COLORS: Record<string, string> = {
  'safe-completed': 'border-success bg-success/10 text-base-content',
  'pause-clinical-review': 'border-warning bg-warning/10 text-base-content',
  'do-not-transfuse': 'border-error bg-error/10 text-base-content',
  'stop-emergency-reaction': 'border-error bg-error/20 text-base-content'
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
