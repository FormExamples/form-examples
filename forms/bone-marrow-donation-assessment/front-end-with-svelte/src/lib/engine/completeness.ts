import type { AssessmentData } from './types.js';

interface ScoredItem {
  label: string;
  value: (d: AssessmentData) => string | number | null;
}

/** Every answer that a donor rule reads. */
export const SCORED_ITEMS: ScoredItem[] = [
  { label: 'date of birth', value: (d) => d.demographics.dateOfBirth },
  { label: 'HLA match', value: (d) => d.donorRegistrationHlaTyping.hlaMatchLevel },
  { label: 'crossmatch', value: (d) => d.donorRegistrationHlaTyping.crossmatchResult },
  { label: 'HIV', value: (d) => d.infectiousDiseaseScreening.hivStatus },
  {
    label: 'hepatitis B surface antigen',
    value: (d) => d.infectiousDiseaseScreening.hepatitisBSurfaceAntigen
  },
  {
    label: 'hepatitis B core antibody',
    value: (d) => d.infectiousDiseaseScreening.hepatitisBCoreAntibody
  },
  { label: 'hepatitis C', value: (d) => d.infectiousDiseaseScreening.hepatitisCAbntibody },
  { label: 'HTLV', value: (d) => d.infectiousDiseaseScreening.htlvStatus },
  { label: 'syphilis', value: (d) => d.infectiousDiseaseScreening.syphilisScreen },
  { label: 'tuberculosis', value: (d) => d.infectiousDiseaseScreening.tuberculosisScreen },
  { label: 'recent infection', value: (d) => d.infectiousDiseaseScreening.recentInfection },
  { label: 'autoimmune disease', value: (d) => d.medicalHistory.hasAutoimmuneDisease },
  { label: 'malignancy', value: (d) => d.medicalHistory.hasMalignancy },
  { label: 'cardiovascular disease', value: (d) => d.medicalHistory.hasCardiovascularDisease },
  { label: 'respiratory disease', value: (d) => d.medicalHistory.hasRespiratoryDisease },
  { label: 'renal disease', value: (d) => d.medicalHistory.hasRenalDisease },
  { label: 'hepatic disease', value: (d) => d.medicalHistory.hasHepaticDisease },
  { label: 'bleeding disorder', value: (d) => d.medicalHistory.hasBleedingDisorder },
  { label: 'neurological condition', value: (d) => d.medicalHistory.hasNeurologicalCondition },
  { label: 'haemoglobin', value: (d) => d.haematologicalAssessment.haemoglobin },
  { label: 'platelet count', value: (d) => d.haematologicalAssessment.plateletCount },
  { label: 'coagulation screen', value: (d) => d.haematologicalAssessment.coagulationScreen },
  { label: 'liver function', value: (d) => d.haematologicalAssessment.liverFunction },
  { label: 'creatinine', value: (d) => d.haematologicalAssessment.creatinine },
  { label: 'general appearance', value: (d) => d.physicalExamination.generalAppearance },
  {
    label: 'cardiovascular examination',
    value: (d) => d.physicalExamination.cardiovascularExamination
  },
  { label: 'respiratory examination', value: (d) => d.physicalExamination.respiratoryExamination },
  { label: 'oxygen saturation', value: (d) => d.physicalExamination.oxygenSaturation },
  {
    label: 'posterior iliac crest',
    value: (d) => d.physicalExamination.posteriorIliacCrestAssessment
  },
  { label: 'ASA grade', value: (d) => d.anaestheticAssessment.asaGrade },
  {
    label: 'anaesthetic complications',
    value: (d) =>
      // The question does not apply to a donor who has never had an anaesthetic.
      d.anaestheticAssessment.anaestheticComplications ||
      (d.anaestheticAssessment.previousAnaesthetic === 'no' ? 'no' : '')
  },
  { label: 'Mallampati score', value: (d) => d.anaestheticAssessment.mallampatiScore },
  {
    label: 'family anaesthetic problems',
    value: (d) => d.anaestheticAssessment.familyAnaestheticProblems
  },
  { label: 'G-CSF eligibility', value: (d) => d.collectionMethodAssessment.gcsfEligible },
  {
    label: 'venous access for apheresis',
    value: (d) => d.collectionMethodAssessment.venousAccessSuitableForApheresis
  },
  { label: 'central line', value: (d) => d.collectionMethodAssessment.centralLineRequired },
  { label: 'coercion', value: (d) => d.psychologicalReadiness.coercionConcerns },
  { label: 'voluntary decision', value: (d) => d.psychologicalReadiness.voluntaryDecision },
  { label: 'anxiety', value: (d) => d.psychologicalReadiness.anxietyAboutProcedure },
  { label: 'understands procedure', value: (d) => d.psychologicalReadiness.understandsProcedure },
  { label: 'willing to proceed', value: (d) => d.psychologicalReadiness.willingToProceed }
];

/** A pending result, like a blank one, could still rule the donor out. */
export function unansweredItems(d: AssessmentData): string[] {
  return SCORED_ITEMS.filter((item) => {
    const value = item.value(d);
    return value === '' || value === null || value === 'pending' || value === 'undecided';
  }).map((item) => item.label);
}

/** The first eight names, then a count. */
export function listItems(items: string[]): string {
  const shown = items.slice(0, 8).join(', ');
  return items.length > 8 ? `${shown} and ${items.length - 8} more` : shown;
}
