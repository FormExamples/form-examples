export const BAND_LABELS: Record<string, string> = {
  'unlikely-adult-adhd': 'Unlikely (0\u20131 Part A)',
  'borderline-adhd-screen': 'Borderline (2\u20133 Part A)',
  'highly-consistent-with-adhd': 'Positive Screen (4\u20136 Part A)'
};

export const BAND_COLORS: Record<string, string> = {
  'unlikely-adult-adhd': 'border-success bg-success/10 text-base-content',
  'borderline-adhd-screen': 'border-warning bg-warning/10 text-base-content',
  'highly-consistent-with-adhd': 'border-error bg-error/10 text-base-content'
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
