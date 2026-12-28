'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'low-risk-g1a1');
  const check = flagCases(engine.detectAdditionalFlags, state);

  for (const [field, cases] of Object.entries({
    potassium: [[5.4], [5.5, 'medium:K-003'], [6, 'high:K-002'], [6.5, 'critical:K-001']],
    bicarbonate: [[17, 'high:ACID-001'], [18, 'medium:ACID-002'], [22]],
    egfr: [[14, 'critical:EGFR-001'], [15, 'high:EGFR-002'], [30, 'medium:EGFR-003'], [45]],
    hemoglobin: [[99, 'high:HB-001'], [100, 'medium:HB-002'], [110]],
    phosphate: [[1.78], [1.79, 'medium:MBD-001']],
    calcium: [[2.09, 'medium:MBD-002'], [2.1]],
  })) {
    for (const [value, ...flags] of cases) check({ bloodTests: { [field]: value } }, ...flags);
  }
  check({ physicalExamination: { systolicBp: 139 } });
  check({ physicalExamination: { systolicBp: 140 } }, 'medium:BP-002');
  check({ physicalExamination: { systolicBp: 180 } }, 'critical:BP-001');
  check({ clinicalImpression: { aksuperimposedOnCkd: 'yes' } }, 'critical:AKI-001');
  check({ presentingSymptoms: { reducedUrineOutput: 'yes' } }, 'high:AKI-002');
  check({ presentingSymptoms: { hematuria: 'yes' } }, 'high:URINE-001');
  check({ imagingBiopsy: { hydronephrosis: 'yes' } }, 'high:IMG-001');
  for (const [field, flag] of Object.entries({
    nephrotoxicDrugs: 'high:NEPH-001', nsaidUse: 'medium:NEPH-002', diabetes: 'medium:RISK-001',
    hypertension: 'low:RISK-002', familyHistoryPolycysticKidney: 'medium:RISK-003', priorAki: 'low:RISK-005',
  })) check({ ckdRiskFactors: { [field]: 'yes' } }, flag);
  check({ ckdRiskFactors: { smoking: 'current' } }, 'medium:RISK-004');
  const imaging = { presentingSymptoms: { confusion: 'yes' }, medicationReview: { contrastImagingPlanned: 'yes' } };
  check({ ...imaging, bloodTests: { egfr: 29 } }, 'high:EGFR-002', 'critical:UREMIA-001', 'high:NEPH-003');
  check({ ...imaging, bloodTests: { egfr: 30 } }, 'medium:EGFR-003');
  const medication = { ckdRiskFactors: { diabetes: 'yes' }, medicationReview: { sglt2Inhibitor: 'no' } };
  check({ ...medication, bloodTests: { egfr: 19 } }, 'high:EGFR-002', 'medium:RISK-001');
  check({ ...medication, bloodTests: { egfr: 20 } }, 'high:EGFR-002', 'medium:RISK-001', 'medium:RX-002');
  check({ urineTests: { acr: 3 }, medicationReview: { aceiArb: 'no' } }, 'medium:ACR-002', 'medium:RX-001');
  check({ urineTests: { acr: 30.1 } }, 'high:ACR-001');

  // Rows are GFR boundaries, columns are A1, A2 and A3.
  for (const [egfr, gfr, risks] of [
    [90, 'G1', ['low', 'moderate', 'high']],
    [60, 'G2', ['low', 'moderate', 'high']],
    [45, 'G3a', ['moderate', 'high', 'very-high']],
    [30, 'G3b', ['high', 'very-high', 'very-high']],
    [15, 'G4', ['very-high', 'very-high', 'very-high']],
    [14, 'G5', ['very-high', 'very-high', 'very-high']],
  ]) {
    for (const [acr, column] of [[2.9, 0], [3, 1], [30, 1], [30.1, 2]]) {
      const data = structuredClone(state);
      data.bloodTests.egfr = egfr;
      data.urineTests.acr = acr;
      const grade = engine.calculateKdigo(data);
      assert.deepEqual([grade.gfrCategory, grade.albuminuriaCategory, grade.riskLevel],
        [gfr, 'A' + (column + 1), risks[column]]);
    }
  }
  const missing = structuredClone(state);
  missing.bloodTests.egfr = missing.bloodTests.serumCreatinine = missing.urineTests.acr = null;
  assert.equal(engine.calculateKdigo(missing).riskLevel, 'unknown');
  Object.assign(missing.clinicalImpression, { gfrCategory: 'G3a', albuminuriaCategory: 'A2' });
  assert.equal(engine.calculateKdigo(missing).riskLevel, 'high');
  if (side === 'html') {
    for (const risk of ['low', 'moderate', 'high', 'very-high', 'unknown']) {
      assert.equal(engine.riskLevelClass(risk), 'risk-' + risk);
    }
    assert.equal(engine.riskLevelLabel('unknown'), 'Insufficient data');
  }
};
