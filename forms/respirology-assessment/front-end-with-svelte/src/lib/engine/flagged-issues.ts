import type { AssessmentData, AdditionalFlag } from './types';
import { STOP_BANG_ITEMS, stopBang } from './utils';

/**
 * Detects additional flags that should be highlighted for the clinician,
 * independent of MRC grade. These are safety-critical alerts.
 */
export function detectAdditionalFlags(data: AssessmentData): AdditionalFlag[] {
  const flags: AdditionalFlag[] = [];

  // ─── Haemoptysis (HIGH) ─────────────────────────────────
  if (data.coughAssessment.haemoptysis === 'yes') {
    flags.push({
      id: 'FLAG-HAEM-001',
      category: 'Haemoptysis',
      message: `Haemoptysis reported${data.coughAssessment.haemoptysisDetails ? ': ' + data.coughAssessment.haemoptysisDetails : ''} - urgent investigation required`,
      priority: 'high'
    });
  }

  // ─── Acute respiratory failure risk (HIGH) ──────────────
  if (
    data.pulmonaryFunction.oxygenSaturation !== null &&
    data.pulmonaryFunction.oxygenSaturation < 88
  ) {
    flags.push({
      id: 'FLAG-RESP-FAIL-001',
      category: 'Respiratory Failure',
      message: `SpO2 ${data.pulmonaryFunction.oxygenSaturation}% - risk of acute respiratory failure`,
      priority: 'high'
    });
  }

  if (data.pulmonaryFunction.fev1 !== null && data.pulmonaryFunction.fev1 < 30) {
    flags.push({
      id: 'FLAG-RESP-FAIL-002',
      category: 'Respiratory Failure',
      message: `FEV1 ${data.pulmonaryFunction.fev1}% predicted - very severe obstruction`,
      priority: 'high'
    });
  }

  // ─── PE risk (HIGH) ─────────────────────────────────────
  if (data.respiratoryHistory.pulmonaryEmbolism === 'yes') {
    flags.push({
      id: 'FLAG-PE-001',
      category: 'Pulmonary Embolism',
      message: `Previous PE${data.respiratoryHistory.peDate ? ' (' + data.respiratoryHistory.peDate + ')' : ''} - assess anticoagulation and recurrence risk`,
      priority: 'high'
    });
  }

  // ─── Oxygen dependent (MEDIUM) ──────────────────────────
  if (data.currentMedications.oxygenTherapy === 'yes') {
    const delivery = data.currentMedications.oxygenDelivery || 'not specified';
    const flow = data.currentMedications.oxygenFlowRate;
    flags.push({
      id: 'FLAG-O2-001',
      category: 'Oxygen Therapy',
      message: `Oxygen dependent (${delivery}${flow ? ', ' + flow + ' L/min' : ''})`,
      priority: 'medium'
    });
  }

  // ─── OSA (MEDIUM) ───────────────────────────────────────
  const osa = stopBang(data.sleepFunctional);
  if (osa.band === 'high' || osa.band === 'intermediate') {
    flags.push({
      id: osa.band === 'high' ? 'FLAG-OSA-001' : 'FLAG-OSA-002',
      category: 'Obstructive Sleep Apnoea',
      message: `STOP-Bang score ${osa.label}`,
      priority: 'medium'
    });
  }

  // ─── Tuberculosis (MEDIUM) ──────────────────────────────
  if (data.respiratoryHistory.tuberculosis === 'yes') {
    const treated = data.respiratoryHistory.tbTreatmentComplete;
    flags.push({
      id: 'FLAG-TB-001',
      category: 'Tuberculosis',
      message:
        treated === 'yes'
          ? 'Previous TB - treatment completed'
          : 'Previous TB - treatment status unclear, assess infectivity',
      priority: treated === 'yes' ? 'medium' : 'high'
    });
  }

  // ─── Interstitial lung disease (MEDIUM) ─────────────────
  if (data.respiratoryHistory.interstitialLungDisease === 'yes') {
    flags.push({
      id: 'FLAG-ILD-001',
      category: 'Interstitial Lung Disease',
      message: `ILD${data.respiratoryHistory.ildType ? ' (' + data.respiratoryHistory.ildType + ')' : ''} - monitor progression`,
      priority: 'medium'
    });
  }

  // ─── Asbestos exposure (MEDIUM) ─────────────────────────
  if (data.smokingExposures.asbestosExposure === 'yes') {
    flags.push({
      id: 'FLAG-ASBESTOS-001',
      category: 'Occupational Exposure',
      message: `Asbestos exposure${data.smokingExposures.asbestosDetails ? ': ' + data.smokingExposures.asbestosDetails : ''} - mesothelioma screening`,
      priority: 'medium'
    });
  }

  // ─── Oral steroids (MEDIUM) ─────────────────────────────
  if (data.currentMedications.oralSteroids === 'yes') {
    flags.push({
      id: 'FLAG-STEROIDS-001',
      category: 'Medication',
      message: `On oral corticosteroids${data.currentMedications.oralSteroidDetails ? ': ' + data.currentMedications.oralSteroidDetails : ''} - consider side effects`,
      priority: 'medium'
    });
  }

  // ─── Drug allergies (MEDIUM) ────────────────────────────
  for (const [i, allergy] of data.allergies.drugAllergies.entries()) {
    if (allergy.severity === 'anaphylaxis') {
      flags.push({
        id: `FLAG-ALLERGY-ANAPH-${i}`,
        category: 'Allergy',
        message: `ANAPHYLAXIS history: ${allergy.allergen}`,
        priority: 'high'
      });
    }
  }

  if (data.allergies.drugAllergies.length > 0) {
    flags.push({
      id: 'FLAG-ALLERGY-001',
      category: 'Allergy',
      message: `${data.allergies.drugAllergies.length} drug allergy/allergies documented`,
      priority: 'medium'
    });
  }

  // ─── Daytime somnolence (LOW) ───────────────────────────
  if (data.sleepFunctional.daytimeSomnolence === 'yes') {
    flags.push({
      id: 'FLAG-SOMN-001',
      category: 'Sleep',
      message: `Daytime somnolence reported${data.sleepFunctional.epworthScore !== null ? ' (Epworth score: ' + data.sleepFunctional.epworthScore + ')' : ''}`,
      priority: 'low'
    });
  }

  // ─── Occupational exposure (LOW) ────────────────────────
  if (data.smokingExposures.occupationalExposure === 'yes') {
    flags.push({
      id: 'FLAG-OCCUP-001',
      category: 'Occupational Exposure',
      message: `Occupational respiratory exposure${data.smokingExposures.occupationalDetails ? ': ' + data.smokingExposures.occupationalDetails : ''}`,
      priority: 'low'
    });
  }

  // ─── Findings that do not change the MRC grade ──────────
  const { fev1, fev1FvcRatio, oxygenSaturation, dlco } = data.pulmonaryFunction;
  const history = data.respiratoryHistory;
  const { bmi } = data.demographics;
  const { packYears, smokingStatus } = data.smokingExposures;
  const { functionalStatus } = data.sleepFunctional;

  const findings: [boolean, AdditionalFlag][] = [
    [
      fev1 !== null && fev1 >= 30 && fev1 < 80,
      {
        id: 'FLAG-FEV1-001',
        category: 'Pulmonary Function',
        message: `FEV1 ${fev1}% predicted - reduced`,
        priority: 'medium'
      }
    ],
    [
      fev1FvcRatio !== null && fev1FvcRatio < 70,
      {
        id: 'FLAG-SPIRO-001',
        category: 'Pulmonary Function',
        message: `FEV1/FVC ${fev1FvcRatio}% (<70%) - obstructive pattern, confirm after bronchodilator`,
        priority: 'medium'
      }
    ],
    [
      oxygenSaturation !== null && oxygenSaturation >= 88 && oxygenSaturation < 93,
      {
        id: 'FLAG-SPO2-001',
        category: 'Pulmonary Function',
        message: `SpO2 ${oxygenSaturation}% - low, assess oxygenation`,
        priority: 'medium'
      }
    ],
    [
      dlco !== null && dlco < 60,
      {
        id: 'FLAG-DLCO-001',
        category: 'Pulmonary Function',
        message: `DLCO ${dlco}% predicted (<60%) - reduced gas transfer`,
        priority: 'medium'
      }
    ],
    [
      data.dyspnoeaAssessment.orthopnoea === 'yes',
      {
        id: 'FLAG-DYSP-001',
        category: 'Dyspnoea',
        message: 'Orthopnoea - consider cardiac causes',
        priority: 'medium'
      }
    ],
    [
      data.dyspnoeaAssessment.pnd === 'yes',
      {
        id: 'FLAG-DYSP-002',
        category: 'Dyspnoea',
        message: 'Paroxysmal nocturnal dyspnoea - consider cardiac causes',
        priority: 'medium'
      }
    ],
    [
      history.copd === 'yes',
      {
        id: 'FLAG-HIST-001',
        category: 'Respiratory History',
        message: `COPD${history.copdSeverity ? ` (${history.copdSeverity})` : ''}`,
        priority: 'medium'
      }
    ],
    [
      history.bronchiectasis === 'yes',
      {
        id: 'FLAG-HIST-002',
        category: 'Respiratory History',
        message: 'Bronchiectasis',
        priority: 'medium'
      }
    ],
    [
      history.pneumonia === 'yes' && history.pneumoniaRecurrent === 'yes',
      {
        id: 'FLAG-HIST-003',
        category: 'Respiratory History',
        message: 'Recurrent pneumonia - look for an underlying cause',
        priority: 'medium'
      }
    ],
    [
      history.asthma === 'yes',
      {
        id: 'FLAG-HIST-004',
        category: 'Respiratory History',
        message: 'Asthma',
        priority: 'low'
      }
    ],
    [
      smokingStatus === 'current',
      {
        id: 'FLAG-SMOKE-001',
        category: 'Smoking',
        message: 'Current smoker - offer help to stop',
        priority: 'medium'
      }
    ],
    [
      packYears !== null && packYears > 30,
      {
        id: 'FLAG-SMOKE-002',
        category: 'Smoking',
        message: `Heavy smoking history (${packYears} pack-years)`,
        priority: 'medium'
      }
    ],
    [
      functionalStatus === 'limited' || functionalStatus === 'dependent',
      {
        id: 'FLAG-FUNC-001',
        category: 'Functional',
        message: `Functional status: ${functionalStatus}`,
        priority: 'medium'
      }
    ],
    [
      bmi !== null && bmi >= 30,
      {
        id: 'FLAG-BMI-001',
        category: 'Obesity',
        message: `BMI ${bmi} (30 or more)`,
        priority: 'low'
      }
    ]
  ];
  for (const [present, flag] of findings) if (present) flags.push(flag);

  // ─── Incomplete assessment ───────────────────────────────
  const missing: string[] = [];
  if (!data.dyspnoeaAssessment.mrcGrade) missing.push('MRC dyspnoea grade');
  // STOP-Bang is optional, so it is only incomplete once started. High risk is final.
  if (osa.missing.length < STOP_BANG_ITEMS.length && osa.band !== 'high') {
    missing.push(...osa.missing.map((name) => `STOP-Bang ${name}`));
  }
  if (missing.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete assessment',
      message: `Not answered: ${missing.join(', ')}`,
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}
