// Agile Consulting Scorecard for Hiring Help — the items and the blank record.
//
// The scoring is in score-grader.js and the modules it imports, which are the
// same as front-end-with-svelte/src/lib/engine/. No DOM, no side effects.

import { gradeScorecard } from './score-grader.js';

// The 16 items, in scorecard order.
const ITEMS = [
  { key: 'm1', group: 'manifesto', heading: 'Manifesto 1 — Individuals and interactions',
    prompt: 'Every leader is in conversation with customers ≥ 1 hour per week, with weekly results radiated to stakeholders.' },
  { key: 'm2', group: 'manifesto', heading: 'Manifesto 2 — Working software',
    prompt: 'The team has launched a brand-new "hello world" program to production and discussed the experience.' },
  { key: 'm3', group: 'manifesto', heading: 'Manifesto 3 — Customer collaboration',
    prompt: 'The organization has bought copies of the customer\'s favourite book and shared with the team (org spend, not personal).' },
  { key: 'm4', group: 'manifesto', heading: 'Manifesto 4 — Responding to change',
    prompt: 'Every senior leader (BoD/CXO/VP/Dir) has read one agile change-management book and shared three takeaways.' },
  { key: 'p1', group: 'principles-a', heading: 'Principle 1 — Customer satisfaction',
    prompt: 'Every product lead measures customer Net Promoter Score (NPS).' },
  { key: 'p2', group: 'principles-a', heading: 'Principle 2 — Welcome changing requirements',
    prompt: 'The "hello world" program has been internationalized to ≥ 1 additional language using the user locale.' },
  { key: 'p3', group: 'principles-a', heading: 'Principle 3 — Deliver frequently',
    prompt: 'The internationalized "hello world" version has been launched to production and verified by a native speaker.' },
  { key: 'p4', group: 'principles-a', heading: 'Principle 4 — Business and developers together',
    prompt: 'Commitment is in place from every product / project / programme / practice lead.' },
  { key: 'p5', group: 'principles-b', heading: 'Principle 5 — Motivated individuals',
    prompt: 'A 3-amigos team (business + dev + test) has shipped a real new MVP within 30 days and on budget.' },
  { key: 'p6', group: 'principles-b', heading: 'Principle 6 — Face-to-face',
    prompt: 'Every product owner has committed to ≥ 50 % face-to-face time (or weekly-video equivalent for remote teams).' },
  { key: 'p7', group: 'principles-b', heading: 'Principle 7 — Working software is the primary measure',
    prompt: 'A new "fizz buzz" program has been created and shipped to production.' },
  { key: 'p8', group: 'principles-b', heading: 'Principle 8 — Sustainable pace',
    prompt: 'All staff have a sustaining budget for ≥ 1 year secured.' },
  { key: 'p9', group: 'principles-c', heading: 'Principle 9 — Technical excellence',
    prompt: 'Quality-attribute metrics are wired into pre-commit hooks and continuous integration.' },
  { key: 'p10', group: 'principles-c', heading: 'Principle 10 — Simplicity',
    prompt: 'Every product team has ≥ 2 people with process-improvement skills (Lean / Six Sigma / VSM / TPS / TPC).' },
  { key: 'p11', group: 'principles-c', heading: 'Principle 11 — Self-organizing teams',
    prompt: 'A 5-point Likert "our team is self-organizing" averages "Agree" or better.' },
  { key: 'p12', group: 'principles-c', heading: 'Principle 12 — Reflection',
    prompt: 'Every leader has shared their previous 2 retrospectives with all stakeholders.' },
];

const MANIFESTO_KEYS = ['m1', 'm2', 'm3', 'm4'];
const PRINCIPLE_KEYS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11', 'p12'];

/**
 * A blank scorecard, in the shape the page exports and gradeScorecard() reads.
 * Every item is `{ done: null, evidence: '' }`: null = not answered, false = an
 * explicit "no", true = an explicit "yes".
 */
function emptyScorecard() {
  const item = () => ({ done: null, evidence: '' });
  const manifesto = {}, principles = {};
  for (const k of MANIFESTO_KEYS) manifesto[k] = item();
  for (const k of PRINCIPLE_KEYS) principles[k] = item();
  return {
    organization: {
      organizationName: '', legalName: '', sector: '', sizeBand: '', headcount: null,
      country: '', region: '', website: ''
    },
    respondent: {
      respondentName: '', respondentEmail: '', respondentPhone: '', role: '',
      department: '', seniority: '', timezone: '', preferredContact: ''
    },
    assessment: { assessmentDate: '', status: 'draft' },
    manifesto,
    principles,
    signoff: { override: '', overrideReason: '', signedBy: '' },
  };
}

export { ITEMS, MANIFESTO_KEYS, PRINCIPLE_KEYS, emptyScorecard, gradeScorecard };
