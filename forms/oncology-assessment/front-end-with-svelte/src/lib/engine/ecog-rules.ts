import type { AssessmentData, ECOGGrade, FiredRule } from './types';

/**
 * ECOG Performance Status is a clinician's judgement of what the patient can do. The
 * scale has no formula: stage, symptoms, toxicity, laboratory results and the
 * Karnofsky score are not part of it, so none of them changes the grade. They raise
 * flags instead (flagged-issues).
 *
 * Source: Oken MM, et al. Am J Clin Oncol 1982;5(6):649-655.
 *
 * The form asks for the grade twice. Each recorded grade is one entry here.
 */
export function recordedGrades(data: AssessmentData): FiredRule[] {
  const answers = [
    {
      id: 'PS-INITIAL',
      question: 'demographics',
      answer: data.demographics.ecogPerformanceStatus
    },
    {
      id: 'PS-DETAILED',
      question: 'functional assessment',
      answer: data.functionalNutritional.ecogDetailed
    }
  ];
  return answers
    .filter(({ answer }) => ['0', '1', '2', '3', '4'].includes(answer))
    .map(({ id, question, answer }) => ({
      id,
      system: 'Performance Status',
      description: `ECOG ${answer} recorded in the ${question} section`,
      grade: Number(answer) as ECOGGrade
    }));
}
