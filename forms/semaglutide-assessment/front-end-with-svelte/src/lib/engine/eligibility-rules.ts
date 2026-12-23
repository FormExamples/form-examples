import type { AssessmentData, EligibilityRuleDefinition } from './types';

/**
 * Absolute contraindications - these make a patient ineligible for semaglutide.
 */
export const absoluteContraindications: EligibilityRuleDefinition[] = [
  {
    id: 'CONTRA-ABS-001',
    category: 'Endocrine',
    description: 'Personal history of medullary thyroid carcinoma (MTC)',
    type: 'absolute'
  },
  {
    id: 'CONTRA-ABS-002',
    category: 'Endocrine',
    description: 'Family history of medullary thyroid carcinoma (MTC)',
    type: 'absolute'
  },
  {
    id: 'CONTRA-ABS-003',
    category: 'Endocrine',
    description: 'Multiple Endocrine Neoplasia syndrome type 2 (MEN2)',
    type: 'absolute'
  },
  {
    id: 'CONTRA-ABS-004',
    category: 'Gastrointestinal',
    description: 'History of pancreatitis',
    type: 'absolute'
  },
  {
    id: 'CONTRA-ABS-005',
    category: 'Reproductive',
    description: 'Pregnancy planned or currently pregnant',
    type: 'absolute'
  },
  {
    id: 'CONTRA-ABS-006',
    category: 'Diabetes',
    description: 'Type 1 diabetes mellitus',
    type: 'absolute'
  },
  {
    id: 'CONTRA-ABS-007',
    category: 'Allergy',
    description: 'Known allergy or hypersensitivity to semaglutide',
    type: 'absolute'
  }
];

/**
 * Relative contraindications - these require additional monitoring or clinical judgement.
 */
export const relativeContraindications: EligibilityRuleDefinition[] = [
  {
    id: 'CONTRA-REL-001',
    category: 'Gastrointestinal',
    description: 'Gastroparesis - semaglutide may worsen delayed gastric emptying',
    type: 'relative'
  },
  {
    id: 'CONTRA-REL-002',
    category: 'Gastrointestinal',
    description: 'History of gallstones - GLP-1 RAs may increase cholelithiasis risk',
    type: 'relative'
  },
  {
    id: 'CONTRA-REL-003',
    category: 'Ophthalmology',
    description: 'Severe diabetic retinopathy - rapid HbA1c reduction may worsen',
    type: 'relative'
  },
  {
    id: 'CONTRA-REL-004',
    category: 'Mental Health',
    description: 'History of eating disorder - weight loss medication requires careful monitoring',
    type: 'relative'
  },
  {
    id: 'CONTRA-REL-005',
    category: 'Mental Health',
    description: 'Suicidal ideation - GLP-1 RA safety monitoring required',
    type: 'relative'
  },
  {
    id: 'CONTRA-REL-006',
    category: 'Reproductive',
    description: 'Currently breastfeeding - insufficient safety data',
    type: 'relative'
  },
  {
    id: 'CONTRA-REL-007',
    category: 'Gastrointestinal',
    description: 'Severe gastrointestinal disease - may exacerbate symptoms',
    type: 'relative'
  }
];

/**
 * BMI eligibility thresholds by indication.
 */
export const bmiThresholds = {
  'weight-management': {
    minimumBmi: 30,
    minimumBmiWithComorbidity: 27,
    description: 'BMI >= 30, or >= 27 with weight-related comorbidity'
  },
  'type2-diabetes': {
    minimumBmi: null,
    minimumBmiWithComorbidity: null,
    description: 'No BMI threshold for type 2 diabetes indication'
  },
  'cardiovascular-risk-reduction': {
    minimumBmi: null,
    minimumBmiWithComorbidity: null,
    description: 'No BMI threshold for cardiovascular risk reduction'
  }
};

/**
 * A weight-related comorbidity recorded in the form: cardiovascular disease, or
 * treatment for high blood pressure, high lipids or diabetes.
 */
export function hasRecordedComorbidity(d: AssessmentData): boolean {
  const cv = d.cardiovascularRisk;
  const m = d.currentMedications;
  return (
    [
      cv.previousMI,
      cv.heartFailure,
      cv.peripheralVascularDisease,
      cv.cerebrovascularDisease
    ].includes('yes') ||
    m.insulinTherapy === 'yes' ||
    m.sulfonylureas === 'yes' ||
    m.otherDiabetesMedications.length > 0 ||
    m.antihypertensives.length > 0 ||
    m.lipidLowering.length > 0
  );
}

/**
 * The answers "Eligible" needs and does not have. Pregnancy and breastfeeding
 * are not asked of men; height and weight are needed only for weight management.
 */
export function unansweredEligibilityItems(d: AssessmentData): string[] {
  const cs = d.contraindicationsScreening;
  const items: [string, string | number | null][] = [
    ['primary indication', d.indicationGoals.primaryIndication],
    ['personal history of medullary thyroid carcinoma', cs.personalHistoryMTC],
    ['family history of medullary thyroid carcinoma', cs.familyHistoryMTC],
    ['MEN2 syndrome', cs.men2Syndrome],
    ['pancreatitis', cs.pancreatitisHistory],
    ['severe gastrointestinal disease', cs.severeGIDisease],
    ['type 1 diabetes', cs.type1Diabetes],
    ['severe diabetic retinopathy', cs.diabeticRetinopathySevere],
    ['semaglutide allergy', cs.allergySemaglutide],
    ['gastroparesis', d.gastrointestinalHistory.gastroparesis],
    ['gallstones', d.gastrointestinalHistory.gallstoneHistory],
    ['eating disorder', d.mentalHealthScreening.eatingDisorderHistory],
    ['suicidal ideation', d.mentalHealthScreening.suicidalIdeation]
  ];
  if (d.demographics.sex !== 'male') {
    items.push(['pregnancy', cs.pregnancyPlanned], ['breastfeeding', cs.breastfeeding]);
  }
  if (d.indicationGoals.primaryIndication === 'weight-management') {
    items.push(['height', d.bodyComposition.heightCm], ['weight', d.bodyComposition.weightKg]);
  }
  return items.filter(([, value]) => value === '' || value === null).map(([label]) => label);
}
