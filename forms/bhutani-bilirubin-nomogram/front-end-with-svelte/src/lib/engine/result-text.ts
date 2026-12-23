// Result wording shared by the wizard, the report, the PDF and the dashboard, so
// that a withheld result always reads the same and is never blank.

import type { GradingResult, RiskZone } from './types';

const ZONE_LABELS: Record<string, string> = {
  low: 'Low risk (< 40th centile)',
  'low-intermediate': 'Low-intermediate risk (40th–75th)',
  'high-intermediate': 'High-intermediate risk (75th–95th)',
  high: 'High risk (≥ 95th centile)'
};

/** Risk-zone label. A missing zone means a required input is missing. */
export function riskZoneLabel(zone: RiskZone): string {
  return zone ? ZONE_LABELS[zone] : 'Incomplete';
}

/** Risk zone of a result, saying why when there is none. */
export function riskZoneText(result: GradingResult): string {
  if (result.riskZone) {
    return (
      riskZoneLabel(result.riskZone) + (result.missingItems.length > 0 ? ' — provisional' : '')
    );
  }
  return result.missingItems.length > 0 ? 'Incomplete' : 'Outside the nomogram';
}

/** Gestation-band label. */
export function gestationBandLabel(band: string): string {
  if (band === '') return 'not recorded';
  if (band === 'term') return '38 weeks or more';
  if (band === 'under23') return 'below 23 weeks';
  return `${band} weeks`;
}

/** A NICE threshold for display. */
export function thresholdText(threshold: number | null, provisional: boolean): string {
  if (threshold === null) return 'Not available';
  return provisional
    ? `${threshold} µmol/L (highest possible line; an input is missing)`
    : `${threshold} µmol/L`;
}

/** Where the TSB lies against a NICE threshold. */
export function thresholdStatus(above: boolean | null): string {
  if (above === null) return 'Not known';
  return above ? 'At or above' : 'Below';
}

/** The recommended action for a result. */
export function recommendedAction(result: GradingResult): string {
  if (result.aboveExchange) {
    return 'The TSB is at or above the exchange-transfusion threshold: a medical emergency. Obtain urgent senior / neonatal review, start intensive phototherapy immediately, and prepare for exchange transfusion per local protocol.';
  }
  if (result.abovePhototherapy) {
    return 'The TSB is at or above the phototherapy threshold. Start phototherapy per the gestation-specific NICE chart and repeat the TSB within 4–6 hours.';
  }
  if (result.missingItems.length > 0) {
    return `Incomplete: record ${result.missingItems.join(', ')}. Until then this result cannot show that the baby is below the treatment thresholds.`;
  }
  if (result.abovePhototherapy === null) {
    return 'There is no NICE threshold for this gestational age or age in hours. Seek specialist neonatal advice.';
  }
  if (result.riskZone === 'high' || result.riskZone === 'high-intermediate') {
    return 'The TSB is below the treatment thresholds but in a higher-risk zone. Ensure timely re-testing, closer surveillance, and review against the treatment thresholds.';
  }
  if (result.riskZone === null) {
    return 'The TSB is below the treatment thresholds. The nomogram does not cover this gestational age or age in hours, so no risk zone is assigned. Re-test as clinically indicated.';
  }
  return 'The TSB is below the treatment thresholds and in a lower-risk zone. Interpret in clinical context and re-test as indicated; this is a prediction, not a diagnosis, and does not remove the need for follow-up.';
}
