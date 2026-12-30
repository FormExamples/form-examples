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
    title: 'M-CHAT-R items 1\u201310',
    shortTitle: 'Items 1\u201310'
  },
  {
    number: 4,
    title: 'M-CHAT-R items 11\u201320',
    shortTitle: 'Items 11\u201320'
  },
  {
    number: 5,
    title: 'Clinical notes',
    shortTitle: 'Notes'
  }
];

export const TOTAL_STEPS = steps.length;
