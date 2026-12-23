import type { AssessmentData } from './types.js';

/** A blank privacy notice: `''` for unanswered text, and the box not ticked. */
export function createDefaultData(): AssessmentData {
  return {
    config: {
      practiceName: '',
      practiceAddress: '',
      dpoName: '',
      dpoContactDetails: '',
      researchOrganisations: '',
      dataSharingPartners: ''
    },
    acknowledgment: {
      checked: false,
      patientName: '',
      date: ''
    },
    submittedAt: null
  };
}
