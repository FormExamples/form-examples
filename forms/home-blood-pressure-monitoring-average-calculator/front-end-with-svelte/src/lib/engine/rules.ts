import type { AssessmentData, FiredRule } from './types.js';

export function evaluateHbpm(data: Partial<AssessmentData>) {
  const d = data || {};
  const b = d.bp || ({} as Partial<AssessmentData['bp']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  // NICE NG136: Day 1 is discarded; Days 2-4 minimum (here Days 2, 3, 4, 5 daily means) are averaged
  const days = [
    { lbl: 'Day 2', s: b.day2Sbp, d: b.day2Dbp },
    { lbl: 'Day 3', s: b.day3Sbp, d: b.day3Dbp },
    { lbl: 'Day 4', s: b.day4Sbp, d: b.day4Dbp },
    { lbl: 'Day 5', s: b.day5Sbp, d: b.day5Dbp }
  ];
  const sVals: number[] = [];
  const dVals: number[] = [];
  for (const row of days) {
    if (typeof row.s === 'number' && Number.isFinite(row.s) && row.s > 0) sVals.push(row.s);
    else missingItems.push(`${row.lbl} average systolic BP (mmHg)`);
    if (typeof row.d === 'number' && Number.isFinite(row.d) && row.d > 0) dVals.push(row.d);
    else missingItems.push(`${row.lbl} average diastolic BP (mmHg)`);
  }

  let avgSbp: number | null = null;
  let avgDbp: number | null = null;
  // Peaks come from whatever has been entered: a severe reading cannot wait for a full diary.
  const maxSbp = sVals.length > 0 ? Math.max(...sVals) : null;
  const maxDbp = dVals.length > 0 ? Math.max(...dVals) : null;

  if (sVals.length === 4 && dVals.length === 4) {
    avgSbp = Math.round(sVals.reduce((a, v) => a + v, 0) / 4);
    avgDbp = Math.round(dVals.reduce((a, v) => a + v, 0) / 4);
    firedRules.push({
      id: 'R-HBPM-AVG',
      instrument: 'nice-ng136-hbpm',
      points: avgSbp,
      band: '',
      category: 'home-bp-average',
      description: `NICE NG136 HBPM average (Day 1 discarded; Days 2–5) = ${avgSbp}/${avgDbp} mmHg (peak daily mean ${maxSbp}/${maxDbp}).`
    });
  }
  return { avgSbp, avgDbp, maxSbp, maxDbp, firedRules, missingItems };
}
