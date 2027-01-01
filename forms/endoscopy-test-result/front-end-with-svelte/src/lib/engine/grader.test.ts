import { describe, expect, it } from 'vitest';
import { calculateGrade } from './grader.js';

const blankState = {
  originatingRequestReference: '',
  reportStatus: '',
  performedDate: '',
  reportedDate: '',
  procedure: '',
  extentReached: '',
  preparationQuality: '',
  sedationUsed: false,
  clinicalHistory: '',
  massOrMalignancy: false,
  activeBleeding: false,
  varicesFound: false,
  strictureFound: false,
  ulcerFound: false,
  barrettsOesophagus: false,
  polypsFound: false,
  inflammationFound: false,
  biopsyTaken: false,
  complication: '',
  findingsNarrative: '',
  impression: '',
  reportingCategory: '',
  recommendedFollowUp: '',
  criticalResultCommunicated: false,
  reportedTo: ''
};
const personas = [
  {
    name: 'normal-ogd',
    description: 'Complete OGD to D2 with good views and no abnormality \u2014 normal, no-action.',
    state: {
      originatingRequestReference: 'END-REQ-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-20',
      reportedDate: '2026-08-20',
      procedure: 'ogd',
      extentReached: 'd2-duodenum',
      preparationQuality: 'good',
      sedationUsed: true,
      clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
      massOrMalignancy: false,
      activeBleeding: false,
      varicesFound: false,
      strictureFound: false,
      ulcerFound: false,
      barrettsOesophagus: false,
      polypsFound: false,
      inflammationFound: false,
      biopsyTaken: false,
      complication: 'none',
      findingsNarrative: 'Oesophagus, stomach, and D2 normal to endoscopic inspection.',
      impression: 'Normal upper gastrointestinal endoscopy.',
      reportingCategory: '',
      recommendedFollowUp: 'Reassure and discharge to GP.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'minor-gastritis',
    description: 'Mild antral gastritis on OGD \u2014 abnormal, minor severity, routine follow-up.',
    state: {
      originatingRequestReference: 'END-REQ-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-20',
      reportedDate: '2026-08-20',
      procedure: 'ogd',
      extentReached: 'd2-duodenum',
      preparationQuality: 'good',
      sedationUsed: true,
      clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
      massOrMalignancy: false,
      activeBleeding: false,
      varicesFound: false,
      strictureFound: false,
      ulcerFound: false,
      barrettsOesophagus: false,
      polypsFound: false,
      inflammationFound: true,
      biopsyTaken: true,
      complication: 'none',
      findingsNarrative: 'Mild erythematous antral gastritis; CLO biopsy taken.',
      impression: 'Mild antral gastritis.',
      reportingCategory: '',
      recommendedFollowUp: 'Reassure and discharge to GP.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'moderate-barretts-ulcer',
    description:
      'Barrett oesophagus with distal ulcer on OGD \u2014 abnormal, moderate severity, surveillance flag.',
    state: {
      originatingRequestReference: 'END-REQ-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-20',
      reportedDate: '2026-08-20',
      procedure: 'ogd',
      extentReached: 'd2-duodenum',
      preparationQuality: 'good',
      sedationUsed: true,
      clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
      massOrMalignancy: false,
      activeBleeding: false,
      varicesFound: false,
      strictureFound: false,
      ulcerFound: true,
      barrettsOesophagus: true,
      polypsFound: false,
      inflammationFound: false,
      biopsyTaken: true,
      complication: 'none',
      findingsNarrative: 'Prague C2M4 Barrett segment with small clean-based ulcer.',
      impression: 'Barrett oesophagus and distal oesophageal ulcer.',
      reportingCategory: 'Prague C2M4',
      recommendedFollowUp: 'Reassure and discharge to GP.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'major-varices-stricture',
    description:
      'Grade 2 oesophageal varices and peptic stricture \u2014 abnormal, major severity, urgent specialist referral.',
    state: {
      originatingRequestReference: 'END-REQ-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-20',
      reportedDate: '2026-08-20',
      procedure: 'ogd',
      extentReached: 'd2-duodenum',
      preparationQuality: 'good',
      sedationUsed: true,
      clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
      massOrMalignancy: false,
      activeBleeding: false,
      varicesFound: true,
      strictureFound: true,
      ulcerFound: false,
      barrettsOesophagus: false,
      polypsFound: false,
      inflammationFound: false,
      biopsyTaken: false,
      complication: 'none',
      findingsNarrative: 'Grade 2 oesophageal varices and benign distal stricture.',
      impression: 'Portal-hypertensive varices and stricture.',
      reportingCategory: '',
      recommendedFollowUp: 'Reassure and discharge to GP.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'critical-mass-uncommunicated',
    description:
      'Suspected obstructing oesophageal carcinoma not yet communicated \u2014 critical-alert with uncommunicated flag.',
    state: {
      originatingRequestReference: 'END-REQ-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-20',
      reportedDate: '2026-08-20',
      procedure: 'ogd',
      extentReached: 'd2-duodenum',
      preparationQuality: 'good',
      sedationUsed: true,
      clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
      massOrMalignancy: true,
      activeBleeding: false,
      varicesFound: false,
      strictureFound: false,
      ulcerFound: false,
      barrettsOesophagus: false,
      polypsFound: false,
      inflammationFound: false,
      biopsyTaken: true,
      complication: 'none',
      findingsNarrative: 'Friable obstructing mass at 34 cm; multiple biopsies taken.',
      impression: 'Suspected oesophageal malignancy.',
      reportingCategory: '',
      recommendedFollowUp: 'Reassure and discharge to GP.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'critical-perforation-communicated',
    description:
      'Colonoscopy complicated by suspected perforation, already communicated to surgical registrar \u2014 critical-alert.',
    state: {
      originatingRequestReference: 'END-REQ-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-20',
      reportedDate: '2026-08-20',
      procedure: 'colonoscopy',
      extentReached: 'incomplete',
      preparationQuality: 'good',
      sedationUsed: true,
      clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
      massOrMalignancy: false,
      activeBleeding: false,
      varicesFound: false,
      strictureFound: false,
      ulcerFound: false,
      barrettsOesophagus: false,
      polypsFound: false,
      inflammationFound: false,
      biopsyTaken: false,
      complication: 'perforation',
      findingsNarrative: 'Full-thickness sigmoid defect noted during polypectomy.',
      impression: 'Iatrogenic sigmoid perforation.',
      reportingCategory: '',
      recommendedFollowUp: 'Reassure and discharge to GP.',
      criticalResultCommunicated: true,
      reportedTo: 'Surgical Registrar on call'
    }
  },
  {
    name: 'inconclusive-poor-prep',
    description:
      'Colonoscopy with poor bowel preparation and no definite pathology \u2014 inconclusive, repeat recommended.',
    state: {
      originatingRequestReference: 'END-REQ-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-20',
      reportedDate: '2026-08-20',
      procedure: 'colonoscopy',
      extentReached: 'incomplete',
      preparationQuality: 'poor',
      sedationUsed: true,
      clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
      massOrMalignancy: false,
      activeBleeding: false,
      varicesFound: false,
      strictureFound: false,
      ulcerFound: false,
      barrettsOesophagus: false,
      polypsFound: false,
      inflammationFound: false,
      biopsyTaken: false,
      complication: 'none',
      findingsNarrative: 'Solid stool obscured mucosal views throughout.',
      impression: 'Inadequate examination due to poor bowel preparation.',
      reportingCategory: '',
      recommendedFollowUp: 'Reassure and discharge to GP.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'incomplete-draft',
    description:
      'Preliminary report missing narrative and impression \u2014 withheld classification and incomplete flag.',
    state: {
      originatingRequestReference: 'END-REQ-2026-001',
      reportStatus: 'preliminary',
      performedDate: '2026-08-20',
      reportedDate: '2026-08-20',
      procedure: 'ogd',
      extentReached: 'd2-duodenum',
      preparationQuality: 'good',
      sedationUsed: true,
      clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
      massOrMalignancy: false,
      activeBleeding: false,
      varicesFound: false,
      strictureFound: false,
      ulcerFound: false,
      barrettsOesophagus: false,
      polypsFound: false,
      inflammationFound: false,
      biopsyTaken: false,
      complication: 'none',
      findingsNarrative: '',
      impression: '',
      reportingCategory: '',
      recommendedFollowUp: 'Reassure and discharge to GP.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  }
];

describe('Endoscopy Test Result scoring engine', () => {
  it('withholds reassuring classification on a blank assessment', () => {
    const result = calculateGrade(blankState as never);
    expect(result.complete).toBe(false);
    expect(result.provisional).toBe(true);
    expect(result.missingItems.length).toBeGreaterThan(0);
    expect((result.flags ?? []).length).toBeGreaterThan(0);
  });

  for (const persona of personas) {
    it(`grades persona: ${persona.name}`, () => {
      const result = calculateGrade(persona.state as never);
      expect(result.resultClassification).toBeDefined();
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flags)).toBe(true);
    });
  }
});

describe('audit 2026-12-31 cases', () => {
  const cases = [
    {
      name: 'extent-incomplete',
      state: {
        originatingRequestReference: 'END-REQ-2026-001',
        reportStatus: 'final',
        performedDate: '2026-08-20',
        reportedDate: '2026-08-20',
        procedure: 'ogd',
        extentReached: 'incomplete',
        preparationQuality: 'good',
        sedationUsed: true,
        clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
        massOrMalignancy: false,
        activeBleeding: false,
        varicesFound: false,
        strictureFound: false,
        ulcerFound: false,
        barrettsOesophagus: false,
        polypsFound: false,
        inflammationFound: false,
        biopsyTaken: false,
        complication: 'none',
        findingsNarrative: 'Oesophagus, stomach, and D2 normal to endoscopic inspection.',
        impression: 'Normal upper gastrointestinal endoscopy.',
        reportingCategory: '',
        recommendedFollowUp: 'Reassure and discharge to GP.',
        criticalResultCommunicated: false,
        reportedTo: ''
      },
      expect: {
        resultClassification: 'inconclusive',
        followUpUrgency: 'recommended'
      },
      flags: ['F-ADEQUACY-001'],
      noflags: []
    },
    {
      name: 'complication-other',
      state: {
        originatingRequestReference: 'END-REQ-2026-001',
        reportStatus: 'final',
        performedDate: '2026-08-20',
        reportedDate: '2026-08-20',
        procedure: 'ogd',
        extentReached: 'd2-duodenum',
        preparationQuality: 'good',
        sedationUsed: true,
        clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
        massOrMalignancy: false,
        activeBleeding: false,
        varicesFound: false,
        strictureFound: false,
        ulcerFound: false,
        barrettsOesophagus: false,
        polypsFound: false,
        inflammationFound: false,
        biopsyTaken: false,
        complication: 'other',
        findingsNarrative: 'Oesophagus, stomach, and D2 normal to endoscopic inspection.',
        impression: 'Normal upper gastrointestinal endoscopy.',
        reportingCategory: '',
        recommendedFollowUp: 'Reassure and discharge to GP.',
        criticalResultCommunicated: false,
        reportedTo: ''
      },
      expect: {
        resultClassification: ''
      },
      flags: ['F-COMPLICATION-002'],
      noflags: []
    },
    {
      name: 'complication-bleeding',
      state: {
        originatingRequestReference: 'END-REQ-2026-001',
        reportStatus: 'final',
        performedDate: '2026-08-20',
        reportedDate: '2026-08-20',
        procedure: 'ogd',
        extentReached: 'd2-duodenum',
        preparationQuality: 'good',
        sedationUsed: true,
        clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
        massOrMalignancy: false,
        activeBleeding: false,
        varicesFound: false,
        strictureFound: false,
        ulcerFound: false,
        barrettsOesophagus: false,
        polypsFound: false,
        inflammationFound: false,
        biopsyTaken: false,
        complication: 'bleeding',
        findingsNarrative: 'Oesophagus, stomach, and D2 normal to endoscopic inspection.',
        impression: 'Normal upper gastrointestinal endoscopy.',
        reportingCategory: '',
        recommendedFollowUp: 'Reassure and discharge to GP.',
        criticalResultCommunicated: false,
        reportedTo: ''
      },
      expect: {
        resultClassification: 'abnormal',
        abnormalitySeverity: 'major'
      },
      flags: ['F-COMPLICATION-001'],
      noflags: []
    },
    {
      name: 'cancelled-report',
      state: {
        originatingRequestReference: 'END-REQ-2026-001',
        reportStatus: 'cancelled',
        performedDate: '2026-08-20',
        reportedDate: '2026-08-20',
        procedure: 'ogd',
        extentReached: 'd2-duodenum',
        preparationQuality: 'good',
        sedationUsed: true,
        clinicalHistory: 'Dysphagia and iron-deficiency anaemia.',
        massOrMalignancy: false,
        activeBleeding: false,
        varicesFound: false,
        strictureFound: false,
        ulcerFound: false,
        barrettsOesophagus: false,
        polypsFound: false,
        inflammationFound: false,
        biopsyTaken: false,
        complication: 'none',
        findingsNarrative: 'Oesophagus, stomach, and D2 normal to endoscopic inspection.',
        impression: 'Normal upper gastrointestinal endoscopy.',
        reportingCategory: '',
        recommendedFollowUp: 'Reassure and discharge to GP.',
        criticalResultCommunicated: false,
        reportedTo: ''
      },
      expect: {
        resultClassification: 'inconclusive'
      },
      flags: ['F-ADEQUACY-001'],
      noflags: []
    }
  ];

  it.each(cases)('$name', ({ state, expect: wanted, flags, noflags }) => {
    const result = calculateGrade(state as never) as unknown as Record<string, unknown>;
    const raised = (result.flaggedIssues ?? result.flags ?? []) as {
      id?: string;
      flagId?: string;
    }[];
    const ids = raised.map((f) => f.id ?? f.flagId);
    expect(result).toMatchObject(wanted);
    for (const id of flags) expect(ids).toContain(id);
    for (const id of noflags) expect(ids).not.toContain(id);
  });
});
