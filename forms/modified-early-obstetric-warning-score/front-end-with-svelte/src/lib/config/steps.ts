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
    title: 'Patient & pregnancy phase',
    shortTitle: 'Patient'
  },
  {
    number: 3,
    title: 'Vital signs',
    shortTitle: 'Vitals'
  },
  {
    number: 4,
    title: 'Neurological status',
    shortTitle: 'Neurology'
  },
  {
    number: 5,
    title: 'Obstetric & symptom triggers',
    shortTitle: 'Obstetric'
  },
  {
    number: 6,
    title: 'Clinical notes',
    shortTitle: 'Notes'
  }
];

export const TOTAL_STEPS = steps.length;
