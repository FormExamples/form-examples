export const BAND_LABELS: Record<string, string> = {
  'optimal-or-near-optimal-ldl': 'Optimal / Near-Optimal (<3.0 mmol/L)',
  'elevated-ldl': 'Elevated LDL-C (3.0\u20134.89 mmol/L)',
  'very-high-ldl-fh-screen': 'Very High / FH Screen (>=4.9 mmol/L)'
};

export const BAND_COLORS: Record<string, string> = {
  'optimal-or-near-optimal-ldl': 'border-success bg-success/10 text-base-content',
  'elevated-ldl': 'border-warning bg-warning/10 text-base-content',
  'very-high-ldl-fh-screen': 'border-error bg-error/10 text-base-content'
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
