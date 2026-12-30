export interface StepInfo {
  number: number;
  title: string;
  shortTitle: string;
}

export const steps: StepInfo[] = [
  {
    number: 1,
    title: 'Assessment context',
    shortTitle: 'Context'
  },
  {
    number: 2,
    title: 'Patient identification',
    shortTitle: 'Patient'
  },
  {
    number: 3,
    title: 'Serious health condition categories (29 CFR 825.114\u2013115)',
    shortTitle: 'Medical Facts'
  },
  {
    number: 4,
    title: 'Work capacity, leave schedule & GINA attestation',
    shortTitle: 'Leave & Sign'
  },
  {
    number: 5,
    title: 'Clinical notes',
    shortTitle: 'Notes'
  }
];

export const TOTAL_STEPS = steps.length;
