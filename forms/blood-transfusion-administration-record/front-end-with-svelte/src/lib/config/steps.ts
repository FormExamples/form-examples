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
    title: 'Pre-transfusion bedside safety checks',
    shortTitle: 'Checks'
  },
  {
    number: 4,
    title: 'Observations & transfusion reactions',
    shortTitle: 'Monitoring'
  },
  {
    number: 5,
    title: 'Clinical notes',
    shortTitle: 'Notes'
  }
];

export const TOTAL_STEPS = steps.length;
