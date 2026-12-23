import type { BloodLossBand, CompositeRisk, FiredRule, OperationNote } from './types.js';
import { classifyBloodLoss } from './utils.js';

const BAND_RISK: Record<BloodLossBand, CompositeRisk> = {
  minimal: 'routine',
  mild: 'routine',
  moderate: 'complicated',
  severe: 'high-risk',
  massive: 'critical'
};

/** Units of any blood product given, or blood recorded in the anaesthetic fluids. */
export function wasTransfused(d: OperationNote): boolean {
  const s = d.safety;
  return [
    s.transfusionPrbcUnits,
    s.transfusionFfpUnits,
    s.transfusionPlateletsUnits,
    s.transfusionCryoUnits,
    d.anaesthesia.bloodMl
  ].some((n) => (n ?? 0) > 0);
}

/** Four or more red cell units, or the massive haemorrhage protocol. */
export function isMassiveTransfusion(d: OperationNote): boolean {
  return (
    (d.safety.transfusionPrbcUnits ?? 0) >= 4 ||
    d.safety.massiveHaemorrhageProtocolActivated === 'yes'
  );
}

/** Blood loss over 500 mL, and any transfusion. */
export function applyBloodLossRules(d: OperationNote): FiredRule[] {
  const fired: FiredRule[] = [];
  const ml = d.safety.estimatedBloodLossMl;
  const band = classifyBloodLoss(ml);
  if (band !== '' && BAND_RISK[band] !== 'routine') {
    fired.push({
      ruleId: `R-EBL-${band}`,
      instrument: 'blood-loss',
      grade: band,
      band: BAND_RISK[band],
      category: 'haemorrhage',
      description: `Estimated blood loss ${ml} mL (${band})`
    });
  }
  if (isMassiveTransfusion(d)) {
    fired.push({
      ruleId: 'R-TRANSFUSION-massive',
      instrument: 'transfusion',
      grade: 'massive',
      band: 'high-risk',
      category: 'transfusion',
      description:
        d.safety.massiveHaemorrhageProtocolActivated === 'yes'
          ? 'Massive haemorrhage protocol activated'
          : `${d.safety.transfusionPrbcUnits} units of red cells transfused (4 or more)`
    });
  } else if (wasTransfused(d)) {
    fired.push({
      ruleId: 'R-TRANSFUSION-required',
      instrument: 'transfusion',
      grade: 'required',
      band: 'high-risk',
      category: 'transfusion',
      description: 'Blood products transfused'
    });
  }
  return fired;
}
