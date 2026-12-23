// PCL-5 grader. Pure functions: take an `AssessmentData` object, return the
// total score (0-80), the cluster sub-totals, whether the total reaches the
// provisional PTSD cut-off, and whether the DSM-5 symptom pattern is met.
//
// The two results are the two screening methods the US National Center for PTSD
// describes, and each stands alone:
//   cut-off:  total of 33 or more (its suggested range is 31-33)
//   pattern:  at least 1 B, 1 C, 2 D and 2 E items rated 2 (Moderately) or more
// There are no published severity bands for the PCL-5, so none are given.
//
// A total is given only when all 20 items are answered. Before that, the cut-off
// result is shown only once the answers so far already reach it.

import type {
  AssessmentData,
  ClusterScores,
  CutOffCategory,
  GradingResult,
  PclItemScore
} from './types';
import { detectFiredRules } from './rules';
import { detectAdditionalFlags } from './flagged-issues';

export const CUT_OFF = 33;
export const ITEM_COUNT = 20;

/** Items rated 2 or more that the DSM-5 pattern needs from each cluster. */
const PATTERN = { b: 1, c: 1, d: 2, e: 2 };
const CLUSTERS = ['b', 'c', 'd', 'e'] as const;

/**
 * The item scores of each cluster.
 */
function clusterItems(d: AssessmentData): Record<(typeof CLUSTERS)[number], PclItemScore[]> {
  return {
    b: Object.values(d.clusterBIntrusion),
    c: Object.values(d.clusterCAvoidance),
    d: Object.values(d.clusterDNegativeAlterations),
    e: Object.values(d.clusterEArousalReactivity)
  };
}

function sum(items: PclItemScore[]): number {
  return items.reduce<number>((acc, v) => acc + (v ?? 0), 0);
}

function answered(items: PclItemScore[]): number {
  return items.filter((v) => v !== null && v !== undefined).length;
}

/**
 * Per-cluster sums, `null` for a cluster with an unanswered item.
 */
export function computeClusterScores(d: AssessmentData): ClusterScores {
  const items = clusterItems(d);
  const score = (cluster: PclItemScore[]) =>
    answered(cluster) === cluster.length ? sum(cluster) : null;
  return { b: score(items.b), c: score(items.c), d: score(items.d), e: score(items.e) };
}

/**
 * The cut-off result, or '' while an unanswered item could still change
 * "below" to "at or above".
 */
export function categorise(answeredTotal: number, complete: boolean): CutOffCategory {
  if (answeredTotal >= CUT_OFF) return 'At or above cut-off';
  return complete ? 'Below cut-off' : '';
}

/**
 * DSM-5 symptom pattern: `true` once met, `false` once it cannot be met, and
 * `null` while that depends on unanswered items.
 */
export function meetsDsm5Pattern(d: AssessmentData): boolean | null {
  const items = clusterItems(d);
  const endorsed = (cluster: PclItemScore[]) => cluster.filter((v) => (v ?? 0) >= 2).length;
  if (CLUSTERS.every((c) => endorsed(items[c]) >= PATTERN[c])) return true;
  const possible = CLUSTERS.every(
    (c) => endorsed(items[c]) + items[c].length - answered(items[c]) >= PATTERN[c]
  );
  return possible ? null : false;
}

/**
 * Number of the 20 items answered.
 */
export function answeredItemCount(d: AssessmentData): number {
  return Object.values(clusterItems(d)).reduce((acc, items) => acc + answered(items), 0);
}

export function calculatePcl5(data: AssessmentData): GradingResult {
  const answeredTotal = Object.values(clusterItems(data)).reduce(
    (acc, items) => acc + sum(items),
    0
  );
  const answeredCount = answeredItemCount(data);
  const complete = answeredCount === ITEM_COUNT;
  const category = categorise(answeredTotal, complete);
  const probableDsm5Diagnosis = meetsDsm5Pattern(data);
  const provisional = !complete && category !== '';
  return {
    totalScore: complete ? answeredTotal : null,
    answeredTotal,
    category,
    provisional,
    probableDsm5Diagnosis,
    clusterScores: computeClusterScores(data),
    answeredCount,
    firedRules: detectFiredRules(answeredTotal, category, provisional, probableDsm5Diagnosis),
    additionalFlags: detectAdditionalFlags(data, category, probableDsm5Diagnosis, answeredCount),
    timestamp: new Date().toISOString()
  };
}
