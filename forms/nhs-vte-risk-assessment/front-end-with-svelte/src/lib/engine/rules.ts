import type { AssessmentData, FiredRule } from './types.js';

export function evaluateNhsVte(data: Partial<AssessmentData>) {
  const d = data || {};
  const v = d.vte || ({} as Partial<AssessmentData['vte']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const mob = v.reducedMobility || '';
  const surg = v.majorSurgeryOrTrauma || '';
  const patVte = v.patientVteRiskFactors || '';
  const activeBleed = v.activeBleedingOrCoagulopathy || '';
  const procBleed = v.neurosurgeryLumbarOrStroke || '';

  if (!mob) missingItems.push('Significantly reduced mobility (>= 3 days)');
  if (!surg) missingItems.push('Major surgery (> 90 min / pelvic / lower limb) or trauma');
  if (!patVte) missingItems.push('Patient-related thrombosis risk factors');
  if (!activeBleed)
    missingItems.push('Active bleeding, thrombocytopenia (<75), or anticoagulation');
  if (!procBleed)
    missingItems.push('Acute stroke, lumbar puncture/epidural (<12h), or neuro/eye surgery');

  let vteRiskCount = 0;
  let bleedRiskCount = 0;
  if (mob === 'yes') {
    vteRiskCount += 1;
    firedRules.push({
      id: 'R-VTE-MOB',
      instrument: 'nhs-vte-ng89',
      points: 1,
      band: '',
      category: 'thrombosis-risk',
      description: 'Significantly reduced mobility expected relative to normal state.'
    });
  }
  if (surg === 'yes') {
    vteRiskCount += 1;
    firedRules.push({
      id: 'R-VTE-SURG',
      instrument: 'nhs-vte-ng89',
      points: 1,
      band: '',
      category: 'thrombosis-risk',
      description: 'Major surgical/trauma thrombosis risk present.'
    });
  }
  if (patVte === 'yes') {
    vteRiskCount += 1;
    firedRules.push({
      id: 'R-VTE-PAT',
      instrument: 'nhs-vte-ng89',
      points: 1,
      band: '',
      category: 'thrombosis-risk',
      description:
        'Patient-related VTE risk factors (cancer, age >60, critical care, dehydration, BMI >30, prior VTE, thrombophilia).'
    });
  }
  if (activeBleed === 'yes') {
    bleedRiskCount += 1;
    firedRules.push({
      id: 'R-VTE-BLD1',
      instrument: 'nhs-vte-ng89',
      points: 1,
      band: '',
      category: 'bleeding-risk',
      description:
        'Active bleeding, bleeding disorder, platelets <75, or concurrent full anticoagulation.'
    });
  }
  if (procBleed === 'yes') {
    bleedRiskCount += 1;
    firedRules.push({
      id: 'R-VTE-BLD2',
      instrument: 'nhs-vte-ng89',
      points: 1,
      band: '',
      category: 'bleeding-risk',
      description:
        'High-risk bleeding procedure/condition (acute stroke, epidural/LP within 12h, neurosurgery/eye surgery).'
    });
  }

  // Department of Health VTE risk assessment tool: for a medical patient not
  // expected to have significantly reduced mobility, the assessment is complete.
  // The orthopaedics and maternity settings are not treated as medical.
  const careSetting = (d.context && d.context.careSetting) || '';
  const medicalNotReducedMobility =
    mob === 'no' && surg === 'no' && careSetting !== 'orthopaedics' && careSetting !== 'maternity';

  return {
    vteRiskCount,
    bleedRiskCount,
    reducedMobility: mob,
    medicalNotReducedMobility,
    patientRiskFactors: patVte === 'yes',
    firedRules,
    missingItems
  };
}
