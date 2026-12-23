import type { AssessmentData, LinguisticRating, RolePlayContext } from './types.js';

function emptyRolePlay(): RolePlayContext {
  return {
    scenarioTitle: '',
    scenarioSummary: '',
    patientRole: '',
    setting: '',
    safetyCriticality: '',
    examinerNotes: ''
  };
}

function emptyRating(): LinguisticRating {
  return {
    intelligibility: null,
    fluency: null,
    appropriatenessOfLanguage: null,
    resourcesOfGrammarAndExpression: null
  };
}

/** A blank assessment: `''` for unanswered text, null for unrated criteria. */
export function emptyAssessment(): AssessmentData {
  return {
    candidate: {
      candidateId: '',
      candidateName: '',
      examinerName: '',
      testCentre: '',
      testDate: '',
      profession: 'medicine',
      firstLanguage: '',
      countryOfTraining: '',
      yearsOfExperience: ''
    },
    rolePlay1: emptyRolePlay(),
    rolePlay2: emptyRolePlay(),
    linguisticRolePlay1: emptyRating(),
    linguisticRolePlay2: emptyRating(),
    clinicalIndicators: {
      relationshipBuilding: null,
      understandingPatientPerspective: null,
      providingStructure: null,
      informationGathering: null,
      informationGiving: null,
      examinerNotes: ''
    }
  };
}
