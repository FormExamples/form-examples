export const BAND_LABELS: Record<string, string> = {
  'class-i-low-risk': 'Class I \u2014 Low (0)',
  'class-ii-moderate-risk': 'Class II \u2014 Moderate (1)',
  'class-iii-elevated-risk': 'Class III \u2014 Elevated (2)',
  'class-iv-high-risk': 'Class IV \u2014 High (>=3)'
};

export const BAND_COLORS: Record<string, string> = {
  'class-i-low-risk': 'border-success bg-success/10 text-base-content',
  'class-ii-moderate-risk': 'border-warning bg-warning/10 text-base-content',
  'class-iii-elevated-risk': 'border-error bg-error/10 text-base-content',
  'class-iv-high-risk': 'border-error bg-error/20 text-base-content'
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
