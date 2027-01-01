import type { AssessmentData, FiredRule } from './types.js';

// Removes floating-point noise only; thresholds are compared on unrounded values.
const clean = (value: number) => Math.round(value * 1e9) / 1e9;

export function evaluateElectrolytes(data: Partial<AssessmentData>) {
  const d = data || {};
  const lab = d.labs || ({} as Partial<AssessmentData['labs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const na =
    typeof lab.measuredSodiumMmolL === 'number' &&
    Number.isFinite(lab.measuredSodiumMmolL) &&
    lab.measuredSodiumMmolL > 0
      ? lab.measuredSodiumMmolL
      : null;
  const glu =
    typeof lab.glucoseMmolL === 'number' &&
    Number.isFinite(lab.glucoseMmolL) &&
    lab.glucoseMmolL >= 0
      ? lab.glucoseMmolL
      : null;
  const urea =
    typeof lab.ureaMmolL === 'number' && Number.isFinite(lab.ureaMmolL) && lab.ureaMmolL >= 0
      ? lab.ureaMmolL
      : null;
  const measOsm =
    typeof lab.measuredOsmolalityMosmKg === 'number' &&
    Number.isFinite(lab.measuredOsmolalityMosmKg) &&
    lab.measuredOsmolalityMosmKg > 0
      ? lab.measuredOsmolalityMosmKg
      : null;

  if (na === null) missingItems.push('Measured sodium (mmol/L)');
  if (glu === null) missingItems.push('Serum glucose (mmol/L)');
  if (urea === null) missingItems.push('Serum urea (mmol/L)');
  if (measOsm === null) missingItems.push('Measured serum osmolality (mOsm/kg)');

  let correctedNa: number | null = null;
  let calcOsm: number | null = null;
  let osmGap: number | null = null;
  let correctedNaExact: number | null = null;
  let calcOsmExact: number | null = null;
  let osmGapExact: number | null = null;

  if (na !== null && glu !== null) {
    const excessGlu = Math.max(0, glu - 5.55);
    correctedNaExact = clean(na + 0.288 * excessGlu);
    correctedNa = Math.round(correctedNaExact * 10) / 10;
    firedRules.push({
      id: 'R-NA-KATZ',
      instrument: 'na-osm-calculator',
      points: Math.round(correctedNa),
      band: '',
      category: 'corrected-sodium',
      description: `Katz corrected Na+ = ${correctedNa} mmol/L (measured ${na}, glucose ${glu} mmol/L).`
    });
  }
  if (na !== null && glu !== null && urea !== null) {
    calcOsmExact = clean(2 * na + glu + urea);
    calcOsm = Math.round(calcOsmExact * 10) / 10;
    if (measOsm !== null) {
      osmGapExact = clean(measOsm - calcOsmExact);
      osmGap = Math.round(osmGapExact * 10) / 10;
      firedRules.push({
        id: 'R-OSM-GAP',
        instrument: 'na-osm-calculator',
        points: Math.round(osmGap),
        band: '',
        category: 'osmolar-gap',
        description: `Calculated osmolality = ${calcOsm} mOsm/kg; Osmolar gap = ${osmGap} mOsm/kg.`
      });
    }
  }
  return {
    correctedNa,
    calcOsm,
    osmGap,
    correctedNaExact,
    calcOsmExact,
    osmGapExact,
    glucose: glu,
    firedRules,
    missingItems
  };
}
