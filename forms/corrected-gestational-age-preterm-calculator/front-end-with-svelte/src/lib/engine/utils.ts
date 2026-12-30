export const BAND_LABELS: Record<string, string> = {
  'term-no-adjustment-needed': 'Term (>=37w) \u2014 No Adjustment',
  'moderate-late-preterm-adjust-to-1y': 'Preterm (32\u201336w) \u2014 Adjust to 1 Yr',
  'very-or-extremely-preterm-adjust-to-2y': 'Very/Extreme Preterm (<32w) \u2014 Adjust to 2 Yrs'
};

export const BAND_COLORS: Record<string, string> = {
  'term-no-adjustment-needed': 'border-success bg-success/10 text-base-content',
  'moderate-late-preterm-adjust-to-1y': 'border-warning bg-warning/10 text-base-content',
  'very-or-extremely-preterm-adjust-to-2y': 'border-error bg-error/10 text-base-content'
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
