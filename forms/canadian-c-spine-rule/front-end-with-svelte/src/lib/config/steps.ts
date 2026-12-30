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
    title: 'Step 1 \u2014 High-risk factors',
    shortTitle: 'High Risk'
  },
  {
    number: 4,
    title: 'Step 2 \u2014 Low-risk factors',
    shortTitle: 'Low Risk'
  },
  {
    number: 5,
    title: 'Step 3 \u2014 Active range of motion',
    shortTitle: 'Rotation'
  },
  {
    number: 6,
    title: 'Clinical notes',
    shortTitle: 'Notes'
  }
];

export const TOTAL_STEPS = steps.length;
