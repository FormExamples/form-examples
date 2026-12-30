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
    title: 'Symptoms (MAN)',
    shortTitle: 'Symptoms'
  },
  {
    number: 4,
    title: 'Clinical signs (TRE)',
    shortTitle: 'Signs'
  },
  {
    number: 5,
    title: 'Laboratory results (LS)',
    shortTitle: 'Labs'
  },
  {
    number: 6,
    title: 'Clinical notes',
    shortTitle: 'Notes'
  }
];

export const TOTAL_STEPS = steps.length;
