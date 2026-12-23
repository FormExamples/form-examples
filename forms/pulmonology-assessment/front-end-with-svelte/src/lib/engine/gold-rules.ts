import type { AbcdGroup, AssessmentData, FiredRule, GoldStage, GoldStatus } from './types';

/**
 * GOLD grades and groups, from the GOLD report (Global Initiative for Chronic Obstructive
 * Lung Disease). The grade comes only from post-bronchodilator spirometry: FEV1/FVC below
 * 0.70, then FEV1 as a percentage of the predicted value. Symptoms, exacerbations, treatment
 * and comorbidities never change the grade. Symptoms and exacerbations set the group; the
 * rest raise flags (flagged-issues).
 */
const FEV1_GRADES: { id: string; stage: GoldStage; from: number; description: string }[] = [
  {
    id: 'GOLD-001',
    stage: 1,
    from: 80,
    description: 'FEV1/FVC < 0.70 and FEV1 >= 80% predicted (Mild)'
  },
  {
    id: 'GOLD-002',
    stage: 2,
    from: 50,
    description: 'FEV1/FVC < 0.70 and FEV1 50-79% predicted (Moderate)'
  },
  {
    id: 'GOLD-003',
    stage: 3,
    from: 30,
    description: 'FEV1/FVC < 0.70 and FEV1 30-49% predicted (Severe)'
  },
  {
    id: 'GOLD-004',
    stage: 4,
    from: 0,
    description: 'FEV1/FVC < 0.70 and FEV1 < 30% predicted (Very severe)'
  }
];

/**
 * FEV1/FVC. Worked out from the two volumes when both are entered, because the stored ratio
 * is rounded: 0.697 must not become 0.70.
 */
export function airflowRatio(data: AssessmentData): number | null {
  const { fev1, fvc, fev1FvcRatio } = data.spirometry;
  if (fev1 !== null && fvc !== null && fvc > 0) return fev1 / fvc;
  return fev1FvcRatio;
}

/** The GOLD grade, or the reason there is none. */
export function gradeSpirometry(data: AssessmentData): {
  goldStatus: GoldStatus;
  goldStage: GoldStage | null;
  firedRules: FiredRule[];
} {
  const ratio = airflowRatio(data);
  const fev1 = data.spirometry.fev1PercentPredicted;
  if (ratio !== null && ratio >= 0.7) {
    return { goldStatus: 'not-copd', goldStage: null, firedRules: [] };
  }
  if (ratio === null || fev1 === null) {
    return { goldStatus: 'incomplete', goldStage: null, firedRules: [] };
  }
  const { id, stage, description } =
    FEV1_GRADES.find((grade) => fev1 >= grade.from) ?? FEV1_GRADES[3];
  return {
    goldStatus: 'graded',
    goldStage: stage,
    firedRules: [{ id, system: 'Spirometry', description, stage }]
  };
}

/**
 * The GOLD group: E for two or more exacerbations or any admission; otherwise B for
 * mMRC >= 2 or CAT >= 10, and A below both. Blank while the answers leave it open. The group
 * describes confirmed COPD, so it is also blank without a GOLD grade.
 */
export function abeGroup(data: AssessmentData): AbcdGroup | '' {
  if (gradeSpirometry(data).goldStatus !== 'graded') return '';
  const { exacerbationsPerYear, hospitalizationsPerYear } = data.exacerbationHistory;
  if ((exacerbationsPerYear ?? 0) >= 2 || (hospitalizationsPerYear ?? 0) >= 1) return 'E';
  if (exacerbationsPerYear === null || hospitalizationsPerYear === null) return '';

  const { catScore, mmrcDyspnoea } = data.symptomAssessment;
  if ((catScore ?? 0) >= 10 || Number(mmrcDyspnoea) >= 2) return 'B';
  return catScore === null && mmrcDyspnoea === '' ? '' : 'A';
}

/** The unanswered questions that hold back the grade or the group. */
export function missingItems(data: AssessmentData): string[] {
  const { goldStatus } = gradeSpirometry(data);
  if (goldStatus === 'not-copd') return [];
  const missing: string[] = [];
  if (airflowRatio(data) === null) missing.push('FEV1 and FVC (post-bronchodilator)');
  if (data.spirometry.fev1PercentPredicted === null) missing.push('FEV1 % predicted');
  if (goldStatus === 'graded' && abeGroup(data) !== '') return missing;

  const { exacerbationsPerYear, hospitalizationsPerYear } = data.exacerbationHistory;
  if ((exacerbationsPerYear ?? 0) >= 2 || (hospitalizationsPerYear ?? 0) >= 1) return missing;
  if (exacerbationsPerYear === null) missing.push('exacerbations per year');
  if (hospitalizationsPerYear === null) missing.push('hospital admissions per year');
  const { catScore, mmrcDyspnoea } = data.symptomAssessment;
  if (catScore === null && mmrcDyspnoea === '') missing.push('CAT score or mMRC grade');
  return missing;
}
