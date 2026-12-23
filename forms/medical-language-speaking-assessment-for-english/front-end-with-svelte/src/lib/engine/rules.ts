import type { Anchor, ClinicalCriterion, Criterion, LinguisticCriterion } from './types.js';

// The nine criteria of the OET speaking sub-test: four linguistic criteria rated
// 0-6 in each role-play, and five clinical communication indicators rated 0-3
// once over both. The form, the grader and the report all read this list.

/** What each 0-6 rating means, for the four linguistic criteria. */
export const LINGUISTIC_ANCHORS: Anchor[] = [
  { value: 0, label: '0', description: 'Performance falls short of the lowest descriptor.' },
  { value: 1, label: '1', description: 'Limited control; communication frequently breaks down.' },
  { value: 2, label: '2', description: 'Modest control; communication is achieved with effort.' },
  {
    value: 3,
    label: '3',
    description: 'Acceptable control; communication is generally maintained.'
  },
  { value: 4, label: '4', description: 'Good control; the candidate communicates effectively.' },
  {
    value: 5,
    label: '5',
    description: 'Very good control; minor lapses do not impede communication.'
  },
  {
    value: 6,
    label: '6',
    description: 'Excellent control; performance approaches that of an expert speaker.'
  }
];

/** What each 0-3 rating means, for the five clinical communication indicators. */
export const CLINICAL_ANCHORS: Anchor[] = [
  {
    value: 0,
    label: '0',
    description: 'Indicator not demonstrated; behaviour absent or counter-productive.'
  },
  {
    value: 1,
    label: '1',
    description: 'Partially demonstrated; key elements are missing or under-developed.'
  },
  {
    value: 2,
    label: '2',
    description: 'Demonstrated to a satisfactory standard; minor gaps remain.'
  },
  {
    value: 3,
    label: '3',
    description: 'Demonstrated to a high standard; behaviour is consistent and effective.'
  }
];

const LINGUISTIC: LinguisticCriterion[] = [
  {
    id: 'LING-INT',
    domain: 'linguistic',
    label: 'Intelligibility',
    description:
      'Pronunciation, intonation, accent, rhythm, and stress — how easily the candidate can be understood.',
    maxScore: 6,
    dataField: 'intelligibility',
    anchors: LINGUISTIC_ANCHORS
  },
  {
    id: 'LING-FLU',
    domain: 'linguistic',
    label: 'Fluency',
    description: 'Speech rate, smoothness, hesitations, and the use of filler.',
    maxScore: 6,
    dataField: 'fluency',
    anchors: LINGUISTIC_ANCHORS
  },
  {
    id: 'LING-APP',
    domain: 'linguistic',
    label: 'Appropriateness of Language',
    description:
      'Register, tone, professional vocabulary, and the avoidance of unexplained jargon.',
    maxScore: 6,
    dataField: 'appropriatenessOfLanguage',
    anchors: LINGUISTIC_ANCHORS
  },
  {
    id: 'LING-GRM',
    domain: 'linguistic',
    label: 'Resources of Grammar & Expression',
    description:
      'Range and accuracy of grammar and the breadth of expression available to the candidate.',
    maxScore: 6,
    dataField: 'resourcesOfGrammarAndExpression',
    anchors: LINGUISTIC_ANCHORS
  }
];

const CLINICAL: ClinicalCriterion[] = [
  {
    id: 'CLIN-REL',
    domain: 'clinical',
    label: 'Relationship-building',
    description:
      'Initiating the encounter, demonstrating respect and empathy, and establishing rapport.',
    maxScore: 3,
    dataField: 'relationshipBuilding',
    anchors: CLINICAL_ANCHORS
  },
  {
    id: 'CLIN-UPP',
    domain: 'clinical',
    label: 'Understanding Patient’s Perspective',
    description: 'Eliciting and responding to the patient’s ideas, concerns, and expectations.',
    maxScore: 3,
    dataField: 'understandingPatientPerspective',
    anchors: CLINICAL_ANCHORS
  },
  {
    id: 'CLIN-STR',
    domain: 'clinical',
    label: 'Providing Structure',
    description: 'Sequencing, signposting, summarizing, and managing the time available.',
    maxScore: 3,
    dataField: 'providingStructure',
    anchors: CLINICAL_ANCHORS
  },
  {
    id: 'CLIN-IGT',
    domain: 'clinical',
    label: 'Information-gathering',
    description:
      'Open and closed questioning, active listening, and clarification of patient responses.',
    maxScore: 3,
    dataField: 'informationGathering',
    anchors: CLINICAL_ANCHORS
  },
  {
    id: 'CLIN-IGV',
    domain: 'clinical',
    label: 'Information-giving',
    description:
      'Clear, structured, and patient-appropriate explanation, including checking understanding.',
    maxScore: 3,
    dataField: 'informationGiving',
    anchors: CLINICAL_ANCHORS
  }
];

export const criterionRegistry: Criterion[] = [...LINGUISTIC, ...CLINICAL];

/** The linguistic criteria only. */
export function linguisticCriteria(): LinguisticCriterion[] {
  return LINGUISTIC;
}

/** The clinical communication indicators only. */
export function clinicalCriteria(): ClinicalCriterion[] {
  return CLINICAL;
}
