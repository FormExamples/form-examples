export interface StepInfo {
  number: number;
  title: string;
  shortTitle: string;
}

export const steps: StepInfo[] = [
  {
    number: 1,
    title: 'Referrer details',
    shortTitle: 'Referrer'
  },
  {
    number: 2,
    title: 'Adult at risk',
    shortTitle: 'Adult'
  },
  {
    number: 3,
    title: 'Care Act 2014 s.42 criteria',
    shortTitle: 's.42 Criteria'
  },
  {
    number: 4,
    title: 'Immediate risk & public-interest factors',
    shortTitle: 'Risk'
  },
  {
    number: 5,
    title: 'Making Safeguarding Personal',
    shortTitle: 'Wishes'
  },
  {
    number: 6,
    title: 'Incident summary',
    shortTitle: 'Summary'
  }
];

export const TOTAL_STEPS = steps.length;
