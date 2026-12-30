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
    title: 'Glycaemic control & hypoglycaemia',
    shortTitle: 'Glycaemia'
  },
  {
    number: 4,
    title: 'Blood pressure & renal status',
    shortTitle: 'Cardiorenal'
  },
  {
    number: 5,
    title: 'Foot, retinal & lipid care processes',
    shortTitle: 'Screening'
  },
  {
    number: 6,
    title: 'Clinical notes',
    shortTitle: 'Notes'
  }
];

export const TOTAL_STEPS = steps.length;
