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
    title: 'RCP Three Questions (past month)',
    shortTitle: 'Symptoms'
  },
  {
    number: 4,
    title: 'Exacerbation & reliever risk',
    shortTitle: 'Risk'
  },
  {
    number: 5,
    title: 'Care processes (inhaler & PAAP)',
    shortTitle: 'Care Plan'
  },
  {
    number: 6,
    title: 'Clinical notes',
    shortTitle: 'Notes'
  }
];

export const TOTAL_STEPS = steps.length;
