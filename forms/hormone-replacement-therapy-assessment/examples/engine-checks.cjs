'use strict';

const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'favourable');
  const check = flagCases(engine.detectAdditionalFlags, state);

  check({ contraindicationsScreen: { breastCancerHistory: 'yes', breastCancerDetails: 'ER+ 2019' } }, 'high:BREAST-001');
  check({ contraindicationsScreen: { undiagnosedVaginalBleeding: 'yes' } }, 'high:BLEEDING-001');
  check({ contraindicationsScreen: { liverDisease: 'yes', liverDiseaseDetails: 'Active hepatitis' } }, 'high:LIVER-001');
  check({ contraindicationsScreen: { activeCardiovascularDisease: 'yes', activeCardiovascularDetails: 'Recent MI' } }, 'high:CVD-001');
  check({ breastHealth: { brcaStatus: 'positive', brcaType: 'BRCA1' } }, 'high:BRCA-001');
  check({ contraindicationsScreen: { pregnancy: 'yes' } }, 'high:PREG-001');
  check({
    demographics: { dateOfBirth: '1960-02-08' },
    menopauseStatus: { menopausalStatus: 'post', ageAtMenopause: 48 }
  }, 'medium:LATE-001');
  check({ menopauseStatus: { prematureOvarianInsufficiency: 'yes' } }, 'medium:POI-001');
  check({ menopauseStatus: { surgicalMenopause: 'yes' } }, 'medium:SURGICAL-001');
  check({ breastHealth: { familyHistoryBreastCancer: 'yes' } }, 'medium:FAMHX-BREAST-001');
  check({ breastHealth: { familyHistoryOvarianCancer: 'yes' } }, 'medium:FAMHX-OVARIAN-001');
  check({ boneHealth: { dexaResult: 'osteoporosis' } }, 'medium:OSTEO-001');
  check({ cardiovascularRisk: { qriskScore: 14 } }, 'medium:QRISK-001');
  check({ cardiovascularRisk: { smoking: 'current' } }, 'medium:SMOKING-001');
  check({ cardiovascularRisk: { diabetes: 'yes' } }, 'medium:DIABETES-001');
  check({ breastHealth: { mammogramResult: 'not-done' } }, 'low:MAMMO-001');
};
