import { describe, expect, it } from 'vitest';
import { calculateGrade } from './grader.js';

const blankState = {
  context: {
    clinicianName: '',
    clinicianRole: '',
    assessedAt: '',
    careSetting: ''
  },
  identification: {
    patientIdentifier: ''
  },
  partA: {
    q1FollowsPoint: '',
    q2SuspectedDeaf: '',
    q3PretendPlay: '',
    q4ClimbsThings: '',
    q5UnusualFingerMovements: '',
    q6PointsToAsk: '',
    q7PointsToShow: '',
    q8InterestInChildren: '',
    q9ShowsObjects: '',
    q10RespondsToName: ''
  },
  partB: {
    q11SmilesBack: '',
    q12UpsetByNoise: '',
    q13Walks: '',
    q14EyeContact: '',
    q15CopiesActions: '',
    q16LooksWhereYouLook: '',
    q17SeeksAttention: '',
    q18UnderstandsInstructions: '',
    q19ChecksFaceWhenNew: '',
    q20LikesMovement: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-0',
    description: 'Typical developmental responses across all 20 items \u2014 M-CHAT-R 0.',
    state: {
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
    name: 'medium-risk-4',
    description:
      '4 at-risk items (including reverse-scored item 2) \u2014 M-CHAT-R 4, Follow-Up interview required.',
    state: {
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
    name: 'high-risk-20',
    description:
      'All 20 items at-risk (including reverse-scored 2, 5, 12) \u2014 M-CHAT-R 20, immediate referral.',
    state: {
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
  },
  {
    name: 'incomplete-blank',
    description: 'All 20 items unanswered \u2014 withheld low-risk classification.',
    state: {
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
        q1FollowsPoint: '',
        q2SuspectedDeaf: '',
        q3PretendPlay: '',
        q4ClimbsThings: '',
        q5UnusualFingerMovements: '',
        q6PointsToAsk: '',
        q7PointsToShow: '',
        q8InterestInChildren: '',
        q9ShowsObjects: '',
        q10RespondsToName: ''
      },
      partB: {
        q11SmilesBack: '',
        q12UpsetByNoise: '',
        q13Walks: '',
        q14EyeContact: '',
        q15CopiesActions: '',
        q16LooksWhereYouLook: '',
        q17SeeksAttention: '',
        q18UnderstandsInstructions: '',
        q19ChecksFaceWhenNew: '',
        q20LikesMovement: ''
      },
      note: {
        clinicalNotes: '18-month well-child developmental review.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-0': ['low-risk', 0],
  'medium-risk-4': ['medium-risk', 4],
  'high-risk-20': ['high-risk', 20],
  'incomplete-blank': ['', null]
};

describe('M-CHAT-R/F Toddler Autism Screening scoring engine', () => {
  it('withholds reassuring classification on a blank assessment', () => {
    const result = calculateGrade(blankState as never);
    expect(result.complete).toBe(false);
    expect(result.provisional).toBe(true);
    expect(result.missingItems.length).toBeGreaterThan(0);
    expect((result.flaggedIssues ?? []).some((f) => f.category === 'incomplete-assessment')).toBe(
      true
    );
  });

  for (const persona of personas) {
    it(`grades persona: ${persona.name}`, () => {
      const result = calculateGrade(persona.state as never);
      expect([result.riskBand, result.score]).toEqual(expected[persona.name]);
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});
