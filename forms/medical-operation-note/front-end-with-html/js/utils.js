/** Composite bands, least severe first. */
const RISK_ORDER = ['routine', 'complicated', 'high-risk', 'critical'];

export function maxRisk(a, b) {
  return RISK_ORDER.indexOf(a) >= RISK_ORDER.indexOf(b) ? a : b;
}

/** Blood-loss band for a volume in mL; '' when no volume is recorded. */
export function classifyBloodLoss(ml) {
  if (ml === null) return '';
  if (ml <= 100) return 'minimal';
  if (ml <= 500) return 'mild';
  if (ml <= 1500) return 'moderate';
  if (ml <= 3000) return 'severe';
  return 'massive';
}

/** Human-readable label for a composite operative-risk band. */
export function compositeRiskLabel(r) {
  switch (r) {
    case 'routine':
      return 'Routine';
    case 'complicated':
      return 'Complicated';
    case 'high-risk':
      return 'High-risk';
    case 'critical':
      return 'Critical';
    default:
      return 'Incomplete';
  }
}

/** The band as shown on the page: a provisional band is only the least it can be. */
export function compositeRiskText(r, provisional) {
  const label = compositeRiskLabel(r);
  return provisional ? `At least: ${label}` : label;
}

/**
 * Lily-token utility classes (background / text / border triple) for a
 * composite operative-risk band.
 */
export function compositeRiskColor(r) {
  switch (r) {
    case 'routine':
      return 'bg-success text-success-content border-success';
    case 'complicated':
      return 'bg-warning text-warning-content border-warning';
    case 'high-risk':
    case 'critical':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Human-readable label for a Clavien–Dindo grade. */
export function clavienDindoLabel(g) {
  if (g === '') return 'Not recorded';
  return g === '0' ? 'None' : `Grade ${g}`;
}

/** Human-readable label for an estimated-blood-loss band. */
export function bloodLossBandLabel(b) {
  switch (b) {
    case 'minimal':
      return 'Minimal (up to 100 mL)';
    case 'mild':
      return 'Mild (101 to 500 mL)';
    case 'moderate':
      return 'Moderate (501 to 1500 mL)';
    case 'severe':
      return 'Severe (1501 to 3000 mL)';
    case 'massive':
      return 'Massive (over 3000 mL)';
    default:
      return 'Not recorded';
  }
}

/** Human-readable state of the swab, needle and instrument counts. */
export function countsLabel(c) {
  if (c === 'yes') return 'Agreed';
  return c === 'no' ? 'NOT agreed' : 'Not confirmed';
}

/** HTML-escape a string for safe injection into innerHTML. */
export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Format a timestamp for display. */
export function formatTimestamp(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleString();
  } catch (_e) {
    return String(iso);
  }
}
