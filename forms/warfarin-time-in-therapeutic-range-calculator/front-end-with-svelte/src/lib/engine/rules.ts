import type { AssessmentData, FiredRule } from './types.js';

export function evaluateTtr(data: Partial<AssessmentData>) {
  const d = data || {};
  const w = d.warfarin || ({} as Partial<AssessmentData['warfarin']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const totalTests =
    typeof w.totalInrTests === 'number' && Number.isFinite(w.totalInrTests) && w.totalInrTests > 0
      ? w.totalInrTests
      : null;
  const inRange =
    typeof w.testsInRange === 'number' && Number.isFinite(w.testsInRange) && w.testsInRange >= 0
      ? w.testsInRange
      : null;
  const latestInr =
    typeof w.latestInr === 'number' && Number.isFinite(w.latestInr) && w.latestInr > 0
      ? w.latestInr
      : null;

  if (totalTests === null) missingItems.push('Total INR tests over past 6 months');
  if (inRange === null) missingItems.push('Number of INR tests in target range');
  if (latestInr === null) missingItems.push('Most recent INR reading');

  // More results in range than tests taken is impossible: no percentage.
  const impossible = totalTests !== null && inRange !== null && inRange > totalTests;
  // Outside both usual target ranges (2.0-3.0 and 2.5-3.5).
  const inrOutside = latestInr !== null && (latestInr < 2.0 || latestInr > 3.5);
  let ttrPct: number | null = null;
  let ttrExact: number | null = null;
  if (totalTests !== null && inRange !== null && !impossible) {
    ttrExact = (inRange * 100) / totalTests;
    ttrPct = Math.round(ttrExact * 10) / 10;
    if (ttrExact < 65 && ttrPct >= 65) ttrPct = 64.9;
    firedRules.push({
      id: 'R-WARF-TTR',
      instrument: 'warfarin-ttr',
      points: Math.round(ttrPct),
      band: '',
      category: 'anticoagulation-quality',
      description: `Time in Therapeutic Range (TTR) = ${ttrPct}% (${inRange} of ${totalTests} INR tests in range; NICE NG196 target >= 65%).`
    });
  }
  return { ttrPct, ttrExact, latestInr, impossible, inrOutside, firedRules, missingItems };
}
