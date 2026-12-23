// Reference data for the Bhutani nomogram (prediction) and the NICE CG98
// treatment thresholds (treatment signal), with the interpolation helpers used
// by the classifier in `bhutani-grader.ts`.
//
// The two are independent. The nomogram places a measured point (age in hours,
// TSB) between percentile tracks. The NICE thresholds depend on gestational age
// as well as age in hours. This file holds the reference data and pure lookups.
//
// TSB is in micromoles per litre (µmol/L).

/** [x, y] anchor, sorted ascending by x. */
type Anchor = [number, number];

// ─── Bhutani percentile tracks (prediction) ─────────────────────
// Source: the hour-specific nomogram of Bhutani et al., Pediatrics 1999;103:6–14,
// as reprinted in Figure 2 of the AAP guideline, Pediatrics 2004;114:297–316.
// The paper prints the tracks as a figure, not a table. These are the 4-hourly
// readings of that figure used by the open-source biligram tool, in mg/dL.

/** First and last age (hours) the nomogram covers. */
export const NOMOGRAM_MIN_HOURS = 12;
export const NOMOGRAM_MAX_HOURS = 148;

/** The nomogram describes babies born at 35 weeks or more. */
export const NOMOGRAM_MIN_WEEKS = 35;

/** Bilirubin conversion factor: 1 mg/dL is 17.1 µmol/L. */
export const UMOL_PER_MG_DL = 17.1;

/** [ageHours, p40, p75, p95] in mg/dL. */
export const PERCENTILE_ANCHORS_MG_DL: [number, number, number, number][] = [
  [12, 3.9, 5.1, 7.1],
  [16, 4.3, 5.5, 7.2],
  [20, 4.7, 5.9, 7.4],
  [24, 4.9, 6.1, 7.8],
  [28, 5.5, 7.0, 8.9],
  [32, 6.3, 8.0, 10.0],
  [36, 7.0, 8.9, 11.1],
  [40, 7.8, 9.9, 12.2],
  [44, 8.1, 10.3, 12.5],
  [48, 8.6, 10.8, 13.2],
  [52, 9.0, 11.3, 13.8],
  [56, 9.3, 12.0, 14.4],
  [60, 9.6, 12.6, 15.2],
  [64, 10.2, 12.9, 15.4],
  [68, 10.7, 13.1, 15.6],
  [72, 11.2, 13.4, 15.9],
  [76, 11.3, 13.8, 16.2],
  [80, 11.4, 14.3, 16.4],
  [84, 11.6, 14.7, 16.7],
  [88, 11.8, 14.7, 17.0],
  [92, 12.2, 15.0, 17.2],
  [96, 12.3, 15.2, 17.4],
  [100, 12.5, 15.3, 17.4],
  [104, 12.7, 15.4, 17.5],
  [108, 12.8, 15.5, 17.5],
  [112, 13.0, 15.6, 17.5],
  [116, 13.1, 15.7, 17.6],
  [120, 13.2, 15.8, 17.7],
  [124, 13.2, 15.7, 17.6],
  [128, 13.2, 15.6, 17.5],
  [132, 13.2, 15.5, 17.4],
  [136, 13.2, 15.4, 17.4],
  [140, 13.2, 15.3, 17.3],
  [144, 13.2, 15.2, 17.3],
  [148, 13.0, 15.3, 17.4]
];

// ─── NICE CG98 treatment thresholds (treatment signal) ──────────

/** NICE CG98 covers babies under 28 days old. */
export const NICE_MAX_HOURS = 672;

/** Age (hours) from which every NICE line is flat. */
export const NICE_PLATEAU_HOURS = 96;

/** Lowest gestational age (completed weeks) with a NICE threshold graph. */
export const NICE_MIN_WEEKS = 23;

/**
 * NICE CG98 threshold table, babies of 38 weeks or more:
 * [ageHours, phototherapy, exchange transfusion]. The last row is "96+".
 */
export const TERM_THRESHOLD_TABLE: [number, number, number][] = [
  [0, 100, 100],
  [6, 125, 150],
  [12, 150, 200],
  [18, 175, 250],
  [24, 200, 300],
  [30, 212, 350],
  [36, 225, 400],
  [42, 237, 450],
  [48, 250, 450],
  [54, 262, 450],
  [60, 275, 450],
  [66, 287, 450],
  [72, 300, 450],
  [78, 312, 450],
  [84, 325, 450],
  [90, 337, 450],
  [96, 350, 450]
];

/**
 * The threshold line for a gestational age: 'term' (38 weeks or more), a
 * completed week from '23' to '37', 'under23' (NICE has no graph), or '' when
 * gestational age is not recorded.
 */
export function gestationBand(weeks: number | null): string {
  if (weeks === null || weeks === undefined || Number.isNaN(weeks)) return '';
  if (weeks >= 38) return 'term';
  if (weeks >= NICE_MIN_WEEKS) return String(Math.floor(weeks));
  return 'under23';
}

/**
 * Linear interpolation against anchor points. `x` is clamped to the anchor
 * domain, so nothing is extrapolated.
 */
export function interpolate(anchors: Anchor[], x: number): number {
  const first = anchors[0];
  const last = anchors[anchors.length - 1];
  if (x <= first[0]) return first[1];
  if (x >= last[0]) return last[1];
  for (let i = 0; i < anchors.length - 1; i++) {
    const [x0, y0] = anchors[i];
    const [x1, y1] = anchors[i + 1];
    if (x >= x0 && x <= x1) return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return last[1];
}

/** The three percentile tracks (µmol/L) at an age within the nomogram. */
export function percentileTracks(ageHours: number): { p40: number; p75: number; p95: number } {
  const track = (column: 1 | 2 | 3): number =>
    interpolate(
      PERCENTILE_ANCHORS_MG_DL.map((row): Anchor => [row[0], row[column]]),
      ageHours
    ) * UMOL_PER_MG_DL;
  return { p40: track(1), p75: track(2), p95: track(3) };
}

/**
 * NICE CG98 phototherapy and exchange-transfusion thresholds (µmol/L).
 *
 * 38 weeks or more: the threshold table, joined by straight lines as on the NICE
 * graph. Below 38 weeks: from 72 hours, (weeks × 10) − 100 for phototherapy and
 * weeks × 10 for exchange; before that, a straight line up from 40 and 80 at
 * birth (NICE CG98 full guideline, section 7).
 *
 * @param band  'term' or a completed week from '23' to '37'
 */
export function thresholds(
  band: string,
  ageHours: number
): { phototherapy: number; exchange: number } {
  if (band === 'term') {
    return {
      phototherapy: interpolate(
        TERM_THRESHOLD_TABLE.map((row): Anchor => [row[0], row[1]]),
        ageHours
      ),
      exchange: interpolate(
        TERM_THRESHOLD_TABLE.map((row): Anchor => [row[0], row[2]]),
        ageHours
      )
    };
  }
  const weeks = Number(band);
  return {
    phototherapy: interpolate(
      [
        [0, 40],
        [72, weeks * 10 - 100]
      ],
      ageHours
    ),
    exchange: interpolate(
      [
        [0, 80],
        [72, weeks * 10]
      ],
      ageHours
    )
  };
}

/** Round a number to one decimal place (returns null unchanged). */
export function roundOne(n: number | null): number | null {
  if (n === null || n === undefined || Number.isNaN(n)) return null;
  return Math.round(n * 10) / 10;
}

/** Human-readable label for each risk factor (keys mirror RiskFactors). */
export const RISK_FACTOR_LABELS: Record<string, string> = {
  pretermUnder38: 'Gestational age below 38 weeks',
  previousSiblingJaundice: 'Previous sibling with neonatal jaundice',
  exclusiveBreastfeeding: 'Exclusively breastfed',
  bruising: 'Significant bruising or cephalohaematoma',
  bloodGroupIncompatibility: 'Blood-group incompatibility or positive DAT',
  earlyOnsetUnder24h: 'Jaundice onset before 24 hours of age'
};
