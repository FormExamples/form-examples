import type { AgileConsultingScorecardAssessment, ChecklistItem } from './types.js';

function blankItem(): ChecklistItem {
  return { done: null, evidence: '' };
}

/** A blank scorecard with all fields at their unanswered defaults. */
export function createDefaultAssessment(): AgileConsultingScorecardAssessment {
  return {
    organization: {
      organizationName: '',
      legalName: '',
      sector: '',
      sizeBand: '',
      headcount: null,
      country: '',
      region: '',
      website: ''
    },
    respondent: {
      respondentName: '',
      respondentEmail: '',
      respondentPhone: '',
      role: '',
      department: '',
      seniority: '',
      timezone: '',
      preferredContact: ''
    },
    assessment: {
      assessmentDate: '',
      status: 'draft'
    },
    manifesto: {
      m1: blankItem(),
      m2: blankItem(),
      m3: blankItem(),
      m4: blankItem()
    },
    principles: {
      p1: blankItem(),
      p2: blankItem(),
      p3: blankItem(),
      p4: blankItem(),
      p5: blankItem(),
      p6: blankItem(),
      p7: blankItem(),
      p8: blankItem(),
      p9: blankItem(),
      p10: blankItem(),
      p11: blankItem(),
      p12: blankItem()
    },
    signoff: {
      override: '',
      overrideReason: '',
      signedBy: ''
    }
  };
}
