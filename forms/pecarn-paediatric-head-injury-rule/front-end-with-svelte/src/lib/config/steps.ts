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
    title: 'High-risk predictors',
    shortTitle: 'High Risk'
  },
  {
    number: 4,
    title: 'Intermediate-risk predictors',
    shortTitle: 'Intermediate'
  },
  {
    number: 5,
    title: 'Clinical notes',
    shortTitle: 'Notes'
  }
];

export const TOTAL_STEPS = steps.length;
