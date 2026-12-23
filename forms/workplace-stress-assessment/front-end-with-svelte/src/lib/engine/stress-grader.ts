// HSE Management Standards stress grader. Pure functions: given an
// `AssessmentData` object, return per-domain means + concern categories, and an
// overall risk equal to the worst-domain category.
//
// Reverse-scored items (negatively worded statements like "I have to work very
// fast") are transformed via (6 - raw) before being averaged, so a higher
// domain mean is *always* a more favourable outcome.

import type {
  AssessmentData,
  DomainKey,
  DomainResult,
  DomainResults,
  FiredItem,
  GradingResult,
  RiskLevel
} from './types';
import { stressItems, HSE_BENCHMARKS } from './rules';
import { riskLevelRank } from './utils';
import { detectAdditionalFlags } from './flagged-issues';

/** The seven HSE domains, in the canonical order the engine emits them. */
export const DOMAIN_KEYS: DomainKey[] = [
  'demands',
  'control',
  'managerSupport',
  'peerSupport',
  'relationships',
  'role',
  'change'
];

/**
 * Classify a domain mean against its HSE percentile cut-offs.
 *
 *   mean ≥ goodAt            → 'low'        concern (above 80th percentile)
 *   moderateAt ≤ mean < good → 'moderate'   (50th–80th)
 *   highAt     ≤ mean < mod  → 'high'       (20th–50th)
 *   mean < highAt            → 'very-high'  (below 20th percentile)
 */
export function classifyDomainMean(domainKey: DomainKey, mean: number | null): RiskLevel {
  if (mean === null || Number.isNaN(mean)) return '';
  const b = HSE_BENCHMARKS[domainKey];
  if (!b) return '';
  if (mean >= b.goodAt) return 'low';
  if (mean >= b.moderateAt) return 'moderate';
  if (mean >= b.highAt) return 'high';
  return 'very-high';
}

/** Apply reverse-coding if needed. */
function effectiveValue(raw: number, reverseScored: boolean): number {
  return reverseScored ? 6 - raw : raw;
}

/** Score a single domain. Returns mean (or null), counts and category. */
export function gradeDomain(
  data: AssessmentData,
  domainKey: DomainKey
): { result: DomainResult; fired: FiredItem[] } {
  const fired: FiredItem[] = [];
  const items = stressItems.filter((it) => it.domain === domainKey);
  const section = data[domainKey] as unknown as Record<string, number | null> | undefined;
  let sum = 0;
  let answered = 0;

  for (const item of items) {
    const raw = section ? section[item.id] : null;
    if (raw === null || raw === undefined) continue;
    const numeric = Number(raw);
    if (!Number.isFinite(numeric) || numeric < 1 || numeric > 5) continue;
    const eff = effectiveValue(numeric, item.reverseScored);
    sum += eff;
    answered++;
    fired.push({
      id: item.id,
      domain: item.domain,
      label: item.label,
      rawValue: numeric,
      effectiveValue: eff,
      reverseScored: item.reverseScored
    });
  }

  // Gaps count as 5, the best answer: a category that still holds is proven.
  const complete = answered === items.length;
  const best = (sum + 5 * (items.length - answered)) / items.length;
  const bestCategory = classifyDomainMean(domainKey, best);
  const category = complete || bestCategory !== 'low' ? bestCategory : '';
  const rounded = Math.round(best * 100) / 100;

  return {
    result: {
      mean: complete ? rounded : null,
      meanHighestPossible: rounded,
      answeredCount: answered,
      totalCount: items.length,
      category,
      provisional: !complete && category !== '' && category !== 'very-high'
    },
    fired
  };
}

/**
 * Grade the entire assessment. Computes per-domain means + categories, the
 * overall risk (worst category across the seven domains), the per-item audit
 * trail, and the additional flagged issues. Pure — no side effects.
 */
export function gradeStress(data: AssessmentData): GradingResult {
  const firedRules: FiredItem[] = [];
  const domains = {} as DomainResults;
  let totalAnswered = 0;
  let worst: RiskLevel = '';

  for (const key of DOMAIN_KEYS) {
    const { result, fired } = gradeDomain(data, key);
    domains[key] = result;
    totalAnswered += result.answeredCount;
    firedRules.push(...fired);
    if (result.category && riskLevelRank(result.category) > riskLevelRank(worst)) {
      worst = result.category;
    }
  }

  // An unanswered item can only make the worst domain worse, so 'low' needs every item.
  const complete = totalAnswered === stressItems.length;
  const overallRisk = !complete && worst === 'low' ? '' : worst;
  const provisional = !complete && overallRisk !== '' && overallRisk !== 'very-high';
  const additionalFlags = detectAdditionalFlags(data, domains);

  return {
    domains,
    overallRisk,
    provisional,
    answeredCount: totalAnswered,
    firedRules,
    additionalFlags,
    timestamp: new Date().toISOString()
  };
}
