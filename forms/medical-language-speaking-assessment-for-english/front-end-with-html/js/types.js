// The blank state of the speaking assessment, and the CSS class of a grade. The
// types are described in front-end-with-svelte/src/lib/engine/types.ts; both
// front-ends use the same shape.

/**
 * Build a fresh, fully-blank assessment.
 * Strings default to `''`; numeric ratings default to `null`.
 * @returns {AssessmentData}
 */
function emptyAssessment() {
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
    rolePlay1: {
      scenarioTitle: '',
      scenarioSummary: '',
      patientRole: '',
      setting: '',
      safetyCriticality: '',
      examinerNotes: ''
    },
    rolePlay2: {
      scenarioTitle: '',
      scenarioSummary: '',
      patientRole: '',
      setting: '',
      safetyCriticality: '',
      examinerNotes: ''
    },
    linguisticRolePlay1: {
      intelligibility: null,
      fluency: null,
      appropriatenessOfLanguage: null,
      resourcesOfGrammarAndExpression: null
    },
    linguisticRolePlay2: {
      intelligibility: null,
      fluency: null,
      appropriatenessOfLanguage: null,
      resourcesOfGrammarAndExpression: null
    },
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

/**
 * CSS class for the grade badge; none when the grade is withheld.
 * @param {string} grade
 */
function gradeClass(grade) {
  switch (grade) {
    case 'A':  return 'grade-a';
    case 'B':  return 'grade-b';
    case 'C+': return 'grade-c-plus';
    case 'C':  return 'grade-c';
    case 'D':  return 'grade-d';
    case 'E':  return 'grade-e';
    default:   return '';
  }
}

export { emptyAssessment, gradeClass };
