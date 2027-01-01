import { describe, expect, it } from 'vitest';
import { calculateGrade } from './grader.js';

const blankState = {
  originatingRequestReference: '',
  reportStatus: '',
  performedDate: '',
  reportedDate: '',
  scanType: '',
  gestationWeeks: null,
  fetalCount: null,
  scanAdequacy: '',
  clinicalHistory: '',
  ectopicPregnancy: false,
  absentCardiacActivity: false,
  vasaPraevia: false,
  absentReversedDoppler: false,
  placentaPraevia: false,
  fetalGrowthRestriction: false,
  structuralAnomaly: false,
  oligohydramnios: false,
  shortenedCervix: false,
  breechPresentation: false,
  findingsNarrative: '',
  impression: '',
  reportingCategory: '',
  recommendedFollowUp: '',
  criticalResultCommunicated: false,
  reportedTo: ''
};
const personas = [
  {
    name: 'normal-anomaly',
    description: 'Routine 20-week FASP anomaly scan with adequate views and normal anatomy.',
    state: {
      originatingRequestReference: 'OBS-US-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-22',
      reportedDate: '2026-08-22',
      scanType: 'anomaly',
      gestationWeeks: 20,
      fetalCount: 1,
      scanAdequacy: 'adequate',
      clinicalHistory: 'Routine NHS FASP mid-trimester anomaly scan at 20+0 weeks.',
      ectopicPregnancy: false,
      absentCardiacActivity: false,
      vasaPraevia: false,
      absentReversedDoppler: false,
      placentaPraevia: false,
      fetalGrowthRestriction: false,
      structuralAnomaly: false,
      oligohydramnios: false,
      shortenedCervix: false,
      breechPresentation: false,
      findingsNarrative:
        'Single live intrauterine fetus. Cardiac activity present. Complete FASP anatomy survey normal. Posterior high placenta. Normal amniotic fluid volume.',
      impression: 'Normal 20-week fetal anomaly ultrasound.',
      reportingCategory: '',
      recommendedFollowUp: 'Continue routine midwifery antenatal care.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'minor-breech-term',
    description:
      '36-week growth scan showing uncomplicated breech presentation \u2014 minor abnormality, routine review for ECV.',
    state: {
      originatingRequestReference: 'OBS-US-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-22',
      reportedDate: '2026-08-22',
      scanType: 'growth',
      gestationWeeks: 36,
      fetalCount: 1,
      scanAdequacy: 'adequate',
      clinicalHistory: 'Routine NHS FASP mid-trimester anomaly scan at 20+0 weeks.',
      ectopicPregnancy: false,
      absentCardiacActivity: false,
      vasaPraevia: false,
      absentReversedDoppler: false,
      placentaPraevia: false,
      fetalGrowthRestriction: false,
      structuralAnomaly: false,
      oligohydramnios: false,
      shortenedCervix: false,
      breechPresentation: true,
      findingsNarrative:
        'Well-grown singleton fetus in frank breech presentation; normal liquor and Doppler.',
      impression: 'Uncomplicated breech presentation at 36 weeks.',
      reportingCategory: '',
      recommendedFollowUp: 'Continue routine midwifery antenatal care.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'moderate-short-cervix',
    description:
      'Cervical length 19 mm at 21 weeks with oligohydramnios \u2014 moderate severity, preterm-birth referral.',
    state: {
      originatingRequestReference: 'OBS-US-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-22',
      reportedDate: '2026-08-22',
      scanType: 'cervical-length',
      gestationWeeks: 21,
      fetalCount: 1,
      scanAdequacy: 'adequate',
      clinicalHistory: 'Routine NHS FASP mid-trimester anomaly scan at 20+0 weeks.',
      ectopicPregnancy: false,
      absentCardiacActivity: false,
      vasaPraevia: false,
      absentReversedDoppler: false,
      placentaPraevia: false,
      fetalGrowthRestriction: false,
      structuralAnomaly: false,
      oligohydramnios: true,
      shortenedCervix: true,
      breechPresentation: false,
      findingsNarrative:
        'Transvaginal cervical length 19 mm with mild funneling; reduced deepest vertical pool.',
      impression: 'Shortened cervix and oligohydramnios.',
      reportingCategory: '',
      recommendedFollowUp: 'Continue routine midwifery antenatal care.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'major-fgr-praevia',
    description:
      '32-week growth scan showing EFW < 5th centile and anterior placenta praevia \u2014 major severity, urgent obstetric review.',
    state: {
      originatingRequestReference: 'OBS-US-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-22',
      reportedDate: '2026-08-22',
      scanType: 'growth',
      gestationWeeks: 32,
      fetalCount: 1,
      scanAdequacy: 'adequate',
      clinicalHistory: 'Routine NHS FASP mid-trimester anomaly scan at 20+0 weeks.',
      ectopicPregnancy: false,
      absentCardiacActivity: false,
      vasaPraevia: false,
      absentReversedDoppler: false,
      placentaPraevia: true,
      fetalGrowthRestriction: true,
      structuralAnomaly: false,
      oligohydramnios: false,
      shortenedCervix: false,
      breechPresentation: false,
      findingsNarrative: 'EFW 3rd centile; anterior placenta covering internal os.',
      impression: 'Fetal growth restriction and major placenta praevia.',
      reportingCategory: '',
      recommendedFollowUp: 'Continue routine midwifery antenatal care.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'critical-reversed-doppler-uncommunicated',
    description:
      '30-week Doppler showing reversed end-diastolic umbilical flow, not yet communicated \u2014 critical-alert.',
    state: {
      originatingRequestReference: 'OBS-US-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-22',
      reportedDate: '2026-08-22',
      scanType: 'doppler',
      gestationWeeks: 30,
      fetalCount: 1,
      scanAdequacy: 'adequate',
      clinicalHistory: 'Routine NHS FASP mid-trimester anomaly scan at 20+0 weeks.',
      ectopicPregnancy: false,
      absentCardiacActivity: false,
      vasaPraevia: false,
      absentReversedDoppler: true,
      placentaPraevia: false,
      fetalGrowthRestriction: true,
      structuralAnomaly: false,
      oligohydramnios: false,
      shortenedCervix: false,
      breechPresentation: false,
      findingsNarrative: 'Reversed end-diastolic flow in umbilical artery with severe FGR.',
      impression: 'Critical placental insufficiency.',
      reportingCategory: '',
      recommendedFollowUp: 'Continue routine midwifery antenatal care.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'critical-ectopic-communicated',
    description:
      '7-week early-pregnancy scan showing adnexal ectopic pregnancy, communicated immediately to EPAU registrar.',
    state: {
      originatingRequestReference: 'OBS-US-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-22',
      reportedDate: '2026-08-22',
      scanType: 'viability',
      gestationWeeks: 7,
      fetalCount: 1,
      scanAdequacy: 'adequate',
      clinicalHistory: 'Routine NHS FASP mid-trimester anomaly scan at 20+0 weeks.',
      ectopicPregnancy: true,
      absentCardiacActivity: false,
      vasaPraevia: false,
      absentReversedDoppler: false,
      placentaPraevia: false,
      fetalGrowthRestriction: false,
      structuralAnomaly: false,
      oligohydramnios: false,
      shortenedCervix: false,
      breechPresentation: false,
      findingsNarrative: 'Empty uterus; right adnexal gestational sac with free pelvic fluid.',
      impression: 'Suspected right tubal ectopic pregnancy.',
      reportingCategory: '',
      recommendedFollowUp: 'Continue routine midwifery antenatal care.',
      criticalResultCommunicated: true,
      reportedTo: 'On-call Gynaecology Registrar'
    }
  },
  {
    name: 'inconclusive-non-diagnostic',
    description: 'Non-diagnostic views at 19 weeks requiring rescan \u2014 inconclusive.',
    state: {
      originatingRequestReference: 'OBS-US-2026-001',
      reportStatus: 'final',
      performedDate: '2026-08-22',
      reportedDate: '2026-08-22',
      scanType: 'anomaly',
      gestationWeeks: 20,
      fetalCount: 1,
      scanAdequacy: 'non-diagnostic',
      clinicalHistory: 'Routine NHS FASP mid-trimester anomaly scan at 20+0 weeks.',
      ectopicPregnancy: false,
      absentCardiacActivity: false,
      vasaPraevia: false,
      absentReversedDoppler: false,
      placentaPraevia: false,
      fetalGrowthRestriction: false,
      structuralAnomaly: false,
      oligohydramnios: false,
      shortenedCervix: false,
      breechPresentation: false,
      findingsNarrative: 'Persistent prone fetal lie prevented cardiac outflow tract views.',
      impression: 'Incomplete anomaly survey \u2014 rescan required.',
      reportingCategory: '',
      recommendedFollowUp: 'Continue routine midwifery antenatal care.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  },
  {
    name: 'incomplete-draft',
    description:
      'Preliminary report missing narrative and impression \u2014 withheld classification.',
    state: {
      originatingRequestReference: 'OBS-US-2026-001',
      reportStatus: 'preliminary',
      performedDate: '2026-08-22',
      reportedDate: '2026-08-22',
      scanType: 'anomaly',
      gestationWeeks: 20,
      fetalCount: 1,
      scanAdequacy: 'adequate',
      clinicalHistory: 'Routine NHS FASP mid-trimester anomaly scan at 20+0 weeks.',
      ectopicPregnancy: false,
      absentCardiacActivity: false,
      vasaPraevia: false,
      absentReversedDoppler: false,
      placentaPraevia: false,
      fetalGrowthRestriction: false,
      structuralAnomaly: false,
      oligohydramnios: false,
      shortenedCervix: false,
      breechPresentation: false,
      findingsNarrative: '',
      impression: '',
      reportingCategory: '',
      recommendedFollowUp: 'Continue routine midwifery antenatal care.',
      criticalResultCommunicated: false,
      reportedTo: ''
    }
  }
];

describe('Pregnancy Ultrasound Test Result scoring engine', () => {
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
      name: 'limited-cancelled-no-fetus',
      state: {
        originatingRequestReference: 'OBS-US-2026-001',
        reportStatus: 'cancelled',
        performedDate: '2026-08-22',
        reportedDate: '2026-08-22',
        scanType: 'viability',
        gestationWeeks: 20,
        fetalCount: 0,
        scanAdequacy: 'limited',
        clinicalHistory: 'Routine NHS FASP mid-trimester anomaly scan at 20+0 weeks.',
        ectopicPregnancy: false,
        absentCardiacActivity: false,
        vasaPraevia: false,
        absentReversedDoppler: false,
        placentaPraevia: false,
        fetalGrowthRestriction: false,
        structuralAnomaly: false,
        oligohydramnios: false,
        shortenedCervix: false,
        breechPresentation: false,
        findingsNarrative:
          'Single live intrauterine fetus. Cardiac activity present. Complete FASP anatomy survey normal. Posterior high placenta. Normal amniotic fluid volume.',
        impression: 'Normal 20-week fetal anomaly ultrasound.',
        reportingCategory: '',
        recommendedFollowUp: 'Continue routine midwifery antenatal care.',
        criticalResultCommunicated: false,
        reportedTo: ''
      },
      expect: {
        resultClassification: 'inconclusive',
        followUpUrgency: 'urgent',
        targetTimeframe: 'Within 48 hours'
      },
      flags: ['F-NOFETUS-001', 'F-ADEQUACY-001'],
      noflags: []
    },
    {
      name: 'placenta-praevia-only',
      state: {
        originatingRequestReference: 'OBS-US-2026-001',
        reportStatus: 'final',
        performedDate: '2026-08-22',
        reportedDate: '2026-08-22',
        scanType: 'anomaly',
        gestationWeeks: 20,
        fetalCount: 1,
        scanAdequacy: 'adequate',
        clinicalHistory: 'Routine NHS FASP mid-trimester anomaly scan at 20+0 weeks.',
        ectopicPregnancy: false,
        absentCardiacActivity: false,
        vasaPraevia: false,
        absentReversedDoppler: false,
        placentaPraevia: true,
        fetalGrowthRestriction: false,
        structuralAnomaly: false,
        oligohydramnios: false,
        shortenedCervix: false,
        breechPresentation: false,
        findingsNarrative:
          'Single live intrauterine fetus. Cardiac activity present. Complete FASP anatomy survey normal. Posterior high placenta. Normal amniotic fluid volume.',
        impression: 'Normal 20-week fetal anomaly ultrasound.',
        reportingCategory: '',
        recommendedFollowUp: 'Continue routine midwifery antenatal care.',
        criticalResultCommunicated: false,
        reportedTo: ''
      },
      expect: {
        resultClassification: 'abnormal',
        abnormalitySeverity: 'major'
      },
      flags: ['F-MAJOR-001'],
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
