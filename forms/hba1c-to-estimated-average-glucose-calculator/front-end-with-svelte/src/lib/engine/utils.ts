export const BAND_LABELS: Record<string, string> = {
  'normal-glycaemia': 'Normal (<42 mmol/mol / <6.0%)',
  'non-diabetic-hyperglycaemia': 'Prediabetes (42\u201347 mmol/mol)',
  'diabetes-range': 'Diabetes Range (48\u201374 mmol/mol)',
  'markedly-elevated-diabetes': 'Markedly Elevated (>=75 mmol/mol)'
};

export const BAND_COLORS: Record<string, string> = {
  'normal-glycaemia': 'border-success bg-success/10 text-base-content',
  'non-diabetic-hyperglycaemia': 'border-warning bg-warning/10 text-base-content',
  'diabetes-range': 'border-error bg-error/10 text-base-content',
  'markedly-elevated-diabetes': 'border-error bg-error/20 text-base-content'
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
