export interface StepInfo {
  number: number;
  title: string;
  shortTitle: string;
}

export const steps: StepInfo[] = [
  {
    number: 1,
    title: 'Report identification',
    shortTitle: 'Report'
  },
  {
    number: 2,
    title: 'Examination & dating',
    shortTitle: 'Scan'
  },
  {
    number: 3,
    title: 'Structured obstetric findings',
    shortTitle: 'Findings'
  },
  {
    number: 4,
    title: 'Impression & communication',
    shortTitle: 'Impression'
  }
];

export const TOTAL_STEPS = steps.length;
