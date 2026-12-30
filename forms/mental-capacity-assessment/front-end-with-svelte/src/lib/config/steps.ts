export interface StepInfo {
  number: number;
  title: string;
  shortTitle: string;
}

export const steps: StepInfo[] = [
  {
    number: 1,
    title: 'Assessor & context',
    shortTitle: 'Context'
  },
  {
    number: 2,
    title: 'Person identification',
    shortTitle: 'Person'
  },
  {
    number: 3,
    title: 'Specific decision & practicable support',
    shortTitle: 'Decision'
  },
  {
    number: 4,
    title: 'Functional test (MCA s.3)',
    shortTitle: 'Functional'
  },
  {
    number: 5,
    title: 'Diagnostic threshold & causative nexus (MCA s.2)',
    shortTitle: 'Diagnostic'
  },
  {
    number: 6,
    title: 'Safeguards & best interests',
    shortTitle: 'Safeguards'
  },
  {
    number: 7,
    title: 'Rationale & clinical notes',
    shortTitle: 'Notes'
  }
];

export const TOTAL_STEPS = steps.length;
