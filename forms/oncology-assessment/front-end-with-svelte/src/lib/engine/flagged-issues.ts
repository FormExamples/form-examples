import type { AssessmentData, AdditionalFlag } from './types';
import { calculateECOG } from './ecog-grader';
import { karnofskyToECOG } from './utils';

/**
 * Detects additional flags that should be highlighted for the oncologist,
 * independent of ECOG grade. These are safety-critical alerts.
 */
export function detectAdditionalFlags(data: AssessmentData): AdditionalFlag[] {
  const flags: AdditionalFlag[] = [];

  // ─── Neutropenic fever risk ─────────────────────────────
  if (
    data.sideEffects.neutropenia === 'yes' ||
    (data.laboratoryResults.neutrophils !== null && data.laboratoryResults.neutrophils < 1.0)
  ) {
    flags.push({
      id: 'FLAG-NEUTRO-001',
      category: 'Haematological',
      message: 'Neutropenic fever risk - monitor temperature, consider prophylactic antibiotics',
      priority: 'high'
    });
  }

  // ─── Severe pain ────────────────────────────────────────
  if (data.symptomAssessment.painNRS !== null && data.symptomAssessment.painNRS >= 7) {
    flags.push({
      id: 'FLAG-PAIN-001',
      category: 'Symptoms',
      message: `Severe pain (NRS ${data.symptomAssessment.painNRS}/10) - urgent pain management review`,
      priority: 'high'
    });
  }

  // ─── ECOG Performance Status ────────────────────────────
  const { ecogGrade, firedRules } = calculateECOG(data);
  if (ecogGrade === null) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete assessment',
      message:
        'ECOG Performance Status not recorded - a clinician must grade it. Other findings cannot replace it',
      priority: 'medium'
    });
  } else {
    if (ecogGrade >= 3) {
      flags.push({
        id: 'FLAG-ECOG-001',
        category: 'Performance Status',
        message: `ECOG ${ecogGrade} - poor performance status, review treatment goals`,
        priority: 'high'
      });
    }
    if (firedRules.some((r) => r.grade !== ecogGrade)) {
      flags.push({
        id: 'FLAG-ECOG-002',
        category: 'Performance Status',
        message: `Two different ECOG grades recorded (${firedRules.map((r) => r.grade).join(' and ')}) - the higher is shown, check both`,
        priority: 'medium'
      });
    }
    // The two scales match only roughly, so a difference of one grade is expected.
    const karnofsky = data.functionalNutritional.karnofskyScore;
    const mapped = karnofskyToECOG(karnofsky);
    if (mapped !== null && Math.abs(mapped - ecogGrade) >= 2) {
      flags.push({
        id: 'FLAG-ECOG-003',
        category: 'Performance Status',
        message: `Karnofsky ${karnofsky} does not fit ECOG ${ecogGrade} - check both`,
        priority: 'medium'
      });
    }
  }

  // ─── Active bleeding (severe thrombocytopenia) ──────────
  if (data.laboratoryResults.platelets !== null && data.laboratoryResults.platelets < 20) {
    flags.push({
      id: 'FLAG-BLEED-001',
      category: 'Haematological',
      message: `Active bleeding risk - platelets critically low (${data.laboratoryResults.platelets})`,
      priority: 'high'
    });
  }

  // ─── Cord compression (brain/sarcoma with neuro symptoms)
  if (
    (data.cancerDiagnosis.cancerType === 'brain' ||
      data.cancerDiagnosis.primarySite.toLowerCase().includes('spine') ||
      data.cancerDiagnosis.primarySite.toLowerCase().includes('spinal')) &&
    data.cancerDiagnosis.stageM === '1'
  ) {
    flags.push({
      id: 'FLAG-CORD-001',
      category: 'Oncological Emergency',
      message: 'Potential cord compression - urgent MRI and neurosurgical review',
      priority: 'high'
    });
  }

  // ─── Hypercalcaemia ─────────────────────────────────────
  if (data.laboratoryResults.calcium !== null && data.laboratoryResults.calcium > 2.8) {
    flags.push({
      id: 'FLAG-CALCIUM-001',
      category: 'Metabolic',
      message: `Hypercalcaemia (${data.laboratoryResults.calcium} mmol/L) - hydration and bisphosphonate therapy`,
      priority: 'high'
    });
  }

  // ─── Distress thermometer >7 ────────────────────────────
  if (data.psychosocial.distressThermometer !== null && data.psychosocial.distressThermometer > 7) {
    flags.push({
      id: 'FLAG-DISTRESS-001',
      category: 'Psychosocial',
      message: `High distress score (${data.psychosocial.distressThermometer}/10) - psycho-oncology referral recommended`,
      priority: 'medium'
    });
  }

  // ─── Progressive disease ────────────────────────────────
  if (data.currentTreatment.responseAssessment === 'progressive-disease') {
    flags.push({
      id: 'FLAG-PD-001',
      category: 'Treatment',
      message:
        'Progressive disease on current regimen - consider treatment change or MDT discussion',
      priority: 'medium'
    });
  }

  // ─── Severe weight loss ─────────────────────────────────
  if (data.symptomAssessment.weightChange === 'losing-more-10') {
    flags.push({
      id: 'FLAG-WEIGHT-001',
      category: 'Nutritional',
      message: 'Significant weight loss >10% - nutritional support and dietitian referral',
      priority: 'medium'
    });
  }

  // ─── Malnourished ───────────────────────────────────────
  if (data.functionalNutritional.nutritionalStatus === 'malnourished') {
    flags.push({
      id: 'FLAG-NUTR-001',
      category: 'Nutritional',
      message: 'Malnourished - consider enteral/parenteral nutrition support',
      priority: 'medium'
    });
  }

  // ─── Severe organ toxicity ──────────────────────────────
  if (data.sideEffects.organToxicityGrade === '3' || data.sideEffects.organToxicityGrade === '4') {
    flags.push({
      id: 'FLAG-TOXICITY-001',
      category: 'Side Effects',
      message: `CTCAE Grade ${data.sideEffects.organToxicityGrade} organ toxicity: ${data.sideEffects.organToxicityDetails || 'details not specified'}`,
      priority: 'high'
    });
  }

  // ─── Severe anaemia ─────────────────────────────────────
  if (data.laboratoryResults.haemoglobin !== null && data.laboratoryResults.haemoglobin < 80) {
    flags.push({
      id: 'FLAG-ANAEMIA-001',
      category: 'Haematological',
      message: `Severe anaemia (Hb ${data.laboratoryResults.haemoglobin} g/L) - consider transfusion`,
      priority: 'high'
    });
  }

  // ─── Coagulopathy ───────────────────────────────────────
  if (data.laboratoryResults.inr !== null && data.laboratoryResults.inr > 1.5) {
    flags.push({
      id: 'FLAG-COAG-001',
      category: 'Haematological',
      message: `Elevated INR (${data.laboratoryResults.inr}) - bleeding risk, review anticoagulation`,
      priority: 'medium'
    });
  }

  // ─── Advance care planning ──────────────────────────────
  if (data.psychosocial.advanceCarePlanning === 'yes') {
    flags.push({
      id: 'FLAG-ACP-001',
      category: 'Psychosocial',
      message: 'Advance care planning documented - review preferences',
      priority: 'low'
    });
  }

  // ─── Other findings that need review ────────────────────
  const symptoms = data.symptomAssessment;
  const effects = data.sideEffects;
  const labs = data.laboratoryResults;
  const severe = (grade: string) => grade === '3' || grade === '4';
  const findings: [boolean, AdditionalFlag][] = [
    [
      data.cancerDiagnosis.overallStage === 'IV' || data.cancerDiagnosis.stageM === '1',
      {
        id: 'FLAG-STAGE-001',
        category: 'Cancer Stage',
        message: 'Stage IV disease or distant metastases recorded',
        priority: 'low'
      }
    ],
    [
      severe(effects.neuropathy),
      {
        id: 'FLAG-NEUROPATHY-001',
        category: 'Side Effects',
        message: `CTCAE Grade ${effects.neuropathy} neuropathy - review dose and treatment`,
        priority: 'high'
      }
    ],
    [
      severe(effects.mucositis),
      {
        id: 'FLAG-MUCOSITIS-001',
        category: 'Side Effects',
        message: `CTCAE Grade ${effects.mucositis} mucositis - review intake, pain and treatment`,
        priority: 'high'
      }
    ],
    [
      severe(effects.skinReactions),
      {
        id: 'FLAG-SKIN-001',
        category: 'Side Effects',
        message: `CTCAE Grade ${effects.skinReactions} skin reaction - review treatment`,
        priority: 'high'
      }
    ],
    [
      symptoms.fatigue === 'severe',
      {
        id: 'FLAG-FATIGUE-001',
        category: 'Symptoms',
        message: 'Severe fatigue - look for a treatable cause',
        priority: 'medium'
      }
    ],
    [
      symptoms.nausea === 'severe',
      {
        id: 'FLAG-NAUSEA-001',
        category: 'Symptoms',
        message: 'Severe nausea - review antiemetics and hydration',
        priority: 'medium'
      }
    ],
    [
      symptoms.appetite === 'severely-decreased',
      {
        id: 'FLAG-APPETITE-001',
        category: 'Nutritional',
        message: 'Severely decreased appetite - nutritional assessment',
        priority: 'medium'
      }
    ],
    [
      symptoms.weightChange === 'losing-5-10' ||
        (data.functionalNutritional.weightTrajectory === 'decreasing-rapidly' &&
          symptoms.weightChange !== 'losing-more-10'),
      {
        id: 'FLAG-WEIGHT-002',
        category: 'Nutritional',
        message: 'Weight loss of 5-10%, or weight falling rapidly - nutritional assessment',
        priority: 'medium'
      }
    ],
    [
      symptoms.esasScore !== null && symptoms.esasScore > 60,
      {
        id: 'FLAG-ESAS-001',
        category: 'Symptoms',
        message: `High total ESAS score (${symptoms.esasScore}) - symptom control review`,
        priority: 'medium'
      }
    ],
    [
      (labs.platelets === null && effects.thrombocytopenia === 'yes') ||
        (labs.platelets !== null && labs.platelets >= 20 && labs.platelets < 50),
      {
        id: 'FLAG-PLATELETS-001',
        category: 'Haematological',
        message: `Low platelets (${labs.platelets ?? 'count not entered'}) - bleeding risk`,
        priority: 'medium'
      }
    ],
    [
      labs.haemoglobin !== null && labs.haemoglobin >= 80 && labs.haemoglobin < 100,
      {
        id: 'FLAG-ANAEMIA-002',
        category: 'Haematological',
        message: `Anaemia (Hb ${labs.haemoglobin} g/L)`,
        priority: 'low'
      }
    ],
    [
      labs.albumin !== null && labs.albumin < 25,
      {
        id: 'FLAG-ALBUMIN-001',
        category: 'Laboratory',
        message: `Low albumin (${labs.albumin} g/L)`,
        priority: 'medium'
      }
    ],
    [
      labs.creatinine !== null && labs.creatinine > 200,
      {
        id: 'FLAG-RENAL-001',
        category: 'Laboratory',
        message: `Raised creatinine (${labs.creatinine} umol/L) - check drug doses`,
        priority: 'medium'
      }
    ],
    [
      labs.bilirubin !== null && labs.bilirubin > 50,
      {
        id: 'FLAG-HEPATIC-001',
        category: 'Laboratory',
        message: `Raised bilirubin (${labs.bilirubin} umol/L) - check drug doses`,
        priority: 'medium'
      }
    ],
    [
      labs.ldh !== null && labs.ldh > 480,
      {
        id: 'FLAG-LDH-001',
        category: 'Laboratory',
        message: `Raised LDH (${labs.ldh} U/L)`,
        priority: 'low'
      }
    ],
    [
      data.psychosocial.anxiety === 'severe' || data.psychosocial.depression === 'severe',
      {
        id: 'FLAG-MOOD-001',
        category: 'Psychosocial',
        message: 'Severe anxiety or depression - assess mood and safety',
        priority: 'medium'
      }
    ]
  ];
  for (const [present, flag] of findings) if (present) flags.push(flag);

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}
