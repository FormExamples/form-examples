import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MCH-2026-0001',
    patientIdentifier: 'PED-3301',
    patientName: 'Ella Morris',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-risk',
    flagCount: 0
  },
  {
    id: 'MCH-2026-0002',
    patientIdentifier: 'PED-3302',
    patientName: 'Oscar Ward',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'medium-risk',
    flagCount: 1
  },
  {
    id: 'MCH-2026-0003',
    patientIdentifier: 'PED-3303',
    patientName: 'Zoe Hall',
    assessedDate: '2026-08-22',
    score: 20,
    riskBand: 'high-risk',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MCH-2026-0001',
    data: {
      context: {
        clinicianName: 'HV E. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'health-visiting'
      },
      identification: {
        patientIdentifier: 'PED-3301'
      },
      partA: {
        q1FollowsPoint: 'yes',
        q2SuspectedDeaf: 'no',
        q3PretendPlay: 'yes',
        q4ClimbsThings: 'yes',
        q5UnusualFingerMovements: 'no',
        q6PointsToAsk: 'yes',
        q7PointsToShow: 'yes',
        q8InterestInChildren: 'yes',
        q9ShowsObjects: 'yes',
        q10RespondsToName: 'yes'
      },
      partB: {
        q11SmilesBack: 'yes',
        q12UpsetByNoise: 'no',
        q13Walks: 'yes',
        q14EyeContact: 'yes',
        q15CopiesActions: 'yes',
        q16LooksWhereYouLook: 'yes',
        q17SeeksAttention: 'yes',
        q18UnderstandsInstructions: 'yes',
        q19ChecksFaceWhenNew: 'yes',
        q20LikesMovement: 'yes'
      },
      note: {
        clinicalNotes: '18-month well-child developmental review.'
      }
    }
  },
  {
    id: 'MCH-2026-0002',
    data: {
      context: {
        clinicianName: 'HV E. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'health-visiting'
      },
      identification: {
        patientIdentifier: 'PED-3301'
      },
      partA: {
        q1FollowsPoint: 'no',
        q2SuspectedDeaf: 'yes',
        q3PretendPlay: 'no',
        q4ClimbsThings: 'no',
        q5UnusualFingerMovements: 'no',
        q6PointsToAsk: 'yes',
        q7PointsToShow: 'yes',
        q8InterestInChildren: 'yes',
        q9ShowsObjects: 'yes',
        q10RespondsToName: 'yes'
      },
      partB: {
        q11SmilesBack: 'yes',
        q12UpsetByNoise: 'no',
        q13Walks: 'yes',
        q14EyeContact: 'yes',
        q15CopiesActions: 'yes',
        q16LooksWhereYouLook: 'yes',
        q17SeeksAttention: 'yes',
        q18UnderstandsInstructions: 'yes',
        q19ChecksFaceWhenNew: 'yes',
        q20LikesMovement: 'yes'
      },
      note: {
        clinicalNotes: '18-month well-child developmental review.'
      }
    }
  },
  {
    id: 'MCH-2026-0003',
    data: {
      context: {
        clinicianName: 'HV E. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'health-visiting'
      },
      identification: {
        patientIdentifier: 'PED-3301'
      },
      partA: {
        q1FollowsPoint: 'no',
        q2SuspectedDeaf: 'yes',
        q3PretendPlay: 'no',
        q4ClimbsThings: 'no',
        q5UnusualFingerMovements: 'yes',
        q6PointsToAsk: 'no',
        q7PointsToShow: 'no',
        q8InterestInChildren: 'no',
        q9ShowsObjects: 'no',
        q10RespondsToName: 'no'
      },
      partB: {
        q11SmilesBack: 'no',
        q12UpsetByNoise: 'yes',
        q13Walks: 'no',
        q14EyeContact: 'no',
        q15CopiesActions: 'no',
        q16LooksWhereYouLook: 'no',
        q17SeeksAttention: 'no',
        q18UnderstandsInstructions: 'no',
        q19ChecksFaceWhenNew: 'no',
        q20LikesMovement: 'no'
      },
      note: {
        clinicalNotes: '18-month well-child developmental review.'
      }
    }
  }
];
