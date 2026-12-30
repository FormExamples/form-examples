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
    title: 'Procedure details',
    shortTitle: 'Procedure'
  },
  {
    number: 3,
    title: 'Structured findings & complications',
    shortTitle: 'Findings'
  },
  {
    number: 4,
    title: 'Impression & communication',
    shortTitle: 'Impression'
  }
];

export const TOTAL_STEPS = steps.length;
