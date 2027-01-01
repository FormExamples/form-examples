export const BAND_LABELS: Record<string, string> = {
  'lower-opioid-burden': 'Lower Burden (<50 MME/day)',
  'elevated-risk-50-to-89': 'Elevated Risk (50\u201389 MME/day)',
  'high-overdose-risk-90-plus': 'High Overdose Risk (>=90 MME/day)'
};

export const BAND_COLORS: Record<string, string> = {
  'lower-opioid-burden': 'border-success bg-success/10 text-base-content',
  'elevated-risk-50-to-89': 'border-warning bg-warning/10 text-base-content',
  'high-overdose-risk-90-plus': 'border-error bg-error/10 text-base-content'
};

export function bandLabel(band: string, complete = true): string {
  if (!band) return complete ? 'Not banded' : 'Incomplete';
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
