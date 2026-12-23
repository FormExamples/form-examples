import { ALL_ITEMS } from './items.js';

function emptyAnswers() {
  const out = {};
  for (const item of ALL_ITEMS) {
    out[item.id] = '';
  }
  return out;
}

export function createEmptyChecklist() {
  return {
    respondent: {
      fullName: '',
      email: '',
      role: '',
      teamName: '',
      organisationName: '',
      yearsInAgile: null,
      assessmentDate: '',
      assessmentPeriod: ''
    },
    answers: emptyAnswers(),
    actionPlan: {
      topAction1: '',
      topAction2: '',
      topAction3: '',
      coachNotes: '',
      signedAt: '',
      overallNotes: ''
    }
  };
}
