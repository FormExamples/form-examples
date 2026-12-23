import type {
  AgileChecklist,
  Answer,
  Band,
  GradingResult,
  Maturity,
  SectionScore
} from './types.js';
import {
  ALL_ITEMS,
  PRACTICES_ITEMS,
  STAKEHOLDERS_ITEMS,
  TEAMS_ITEMS,
  type ItemDef,
  type SectionId
} from '#lib/config/items.js';
import { applyMaturityRules } from './maturity-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';

const MIN_ANSWERED_FOR_REPORT = 30;

export function bandFor(percent: number | null): Band {
  if (percent === null) return 'unanswered';
  if (percent >= 75) return 'high';
  if (percent >= 50) return 'mid';
  return 'low';
}

export function deriveMaturity(overallPercent: number | null): Maturity {
  if (overallPercent === null) return 'insufficient-data';
  if (overallPercent >= 90) return 'optimising';
  if (overallPercent >= 75) return 'mature';
  if (overallPercent >= 50) return 'developing';
  if (overallPercent >= 25) return 'initial';
  return 'ad-hoc';
}

/** The percentage of "yes" if every blank item were "no" (lowest) or "yes" (highest). */
function percentRange(s: SectionScore): { lowest: number; highest: number } {
  const total = s.applicableCount + s.unansweredCount;
  return {
    lowest: (s.yesCount / total) * 100,
    highest: ((s.yesCount + s.unansweredCount) / total) * 100
  };
}

/**
 * The band of a section. Blank items could still raise it, so "high" is withheld
 * until it is certain, and a lower band that is not settled is an upper limit.
 */
function settleBand(score: SectionScore): { band: Band; provisional: boolean } {
  if (score.percent === null) return { band: 'unanswered', provisional: false };
  const { lowest, highest } = percentRange(score);
  const best = bandFor(highest);
  if (bandFor(lowest) === best) return { band: best, provisional: false };
  return best === 'high'
    ? { band: 'unanswered', provisional: false }
    : { band: best, provisional: true };
}

/** The composite maturity, by the same rule: "mature" or better must be certain. */
function settleMaturity(
  sections: SectionScore[],
  answeredCount: number
): { maturity: Maturity; provisional: boolean } {
  const withheld = { maturity: 'insufficient-data' as const, provisional: false };
  if (answeredCount < MIN_ANSWERED_FOR_REPORT) return withheld;
  if (sections.some((s) => s.percent === null)) return withheld;

  const ranges = sections.map(percentRange);
  const lowest = deriveMaturity(mean(ranges.map((r) => r.lowest)));
  const best = deriveMaturity(mean(ranges.map((r) => r.highest)));
  if (lowest === best) return { maturity: best, provisional: false };
  if (best === 'optimising' || best === 'mature') return withheld;
  return { maturity: best, provisional: true };
}

function scoreSection(
  section: SectionId,
  items: ItemDef[],
  answers: Record<string, Answer>
): SectionScore {
  let yesCount = 0;
  let noCount = 0;
  let notApplicableCount = 0;
  let unansweredCount = 0;

  for (const item of items) {
    const answer = answers[item.id] ?? '';
    if (answer === 'yes') yesCount += 1;
    else if (answer === 'no') noCount += 1;
    else if (answer === 'not-applicable') notApplicableCount += 1;
    else unansweredCount += 1;
  }

  const applicableCount = yesCount + noCount;
  const percent = applicableCount === 0 ? null : round2((yesCount / applicableCount) * 100);
  const score: SectionScore = {
    section,
    yesCount,
    noCount,
    notApplicableCount,
    unansweredCount,
    applicableCount,
    percent,
    band: 'unanswered',
    provisional: false
  };
  return { ...score, ...settleBand(score) };
}

export function calculateMaturity(data: AgileChecklist): GradingResult {
  const teams = scoreSection('teams', TEAMS_ITEMS, data.answers);
  const stakeholders = scoreSection('stakeholders', STAKEHOLDERS_ITEMS, data.answers);
  const practices = scoreSection('practices', PRACTICES_ITEMS, data.answers);

  const answeredCount =
    teams.yesCount +
    teams.noCount +
    teams.notApplicableCount +
    stakeholders.yesCount +
    stakeholders.noCount +
    stakeholders.notApplicableCount +
    practices.yesCount +
    practices.noCount +
    practices.notApplicableCount;

  const { maturity, provisional } = settleMaturity([teams, stakeholders, practices], answeredCount);
  const overallPercent =
    maturity === 'insufficient-data'
      ? null
      : mean([teams.percent ?? 0, stakeholders.percent ?? 0, practices.percent ?? 0]);
  const missingItems = ALL_ITEMS.map((item) => item.id).filter((id) => !data.answers[id]);

  const { firedRules } = applyMaturityRules({ teams, stakeholders, practices });
  const additionalFlags = detectAdditionalFlags(data, {
    teams,
    stakeholders,
    practices,
    answeredCount,
    missingItems
  });

  return {
    answeredCount,
    teams,
    stakeholders,
    practices,
    overallPercent,
    maturity,
    provisional,
    missingItems,
    firedRules,
    additionalFlags
  };
}

function mean(values: number[]): number {
  return round2(values.reduce((a, b) => a + b, 0) / values.length);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
