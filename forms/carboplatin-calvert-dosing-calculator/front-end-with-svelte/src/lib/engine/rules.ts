import type { AssessmentData, FiredRule } from './types.js';

export function evaluateCalvert(data: Partial<AssessmentData>) {
  const d = data || {};
  const c = d.chemo || ({} as Partial<AssessmentData['chemo']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const auc =
    typeof c.targetAuc === 'number' && Number.isFinite(c.targetAuc) && c.targetAuc > 0
      ? c.targetAuc
      : null;
  const gfr =
    typeof c.gfrMlMin === 'number' && Number.isFinite(c.gfrMlMin) && c.gfrMlMin > 0
      ? c.gfrMlMin
      : null;

  if (auc === null) missingItems.push('Target AUC (mg·min/mL; typically 2–7)');
  if (gfr === null) missingItems.push('Measured or estimated GFR (mL/min)');

  let doseMg: number | null = null;
  let gfrCapped = false;
  if (auc !== null && gfr !== null) {
    gfrCapped = gfr > 125;
    const effGfr = Math.min(gfr, 125);
    doseMg = Math.round(auc * (effGfr + 25));
    firedRules.push({
      id: 'R-CALV-DOSE',
      instrument: 'calvert-carboplatin',
      points: doseMg,
      band: '',
      category: 'chemotherapy-dosing',
      description: `Calvert carboplatin dose = ${doseMg} mg (AUC ${auc} × (effective GFR ${effGfr} + 25); raw GFR ${gfr} mL/min; FDA 125 cap applied: ${gfrCapped ? 'YES' : 'no'}).`
    });
  }
  return { doseMg, gfrCapped, rawGfr: gfr, firedRules, missingItems };
}
