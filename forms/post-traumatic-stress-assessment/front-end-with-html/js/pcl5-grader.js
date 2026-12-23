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

import { detectFiredRules } from './pcl5-rules.js';

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').ClusterScores} ClusterScores
 * @typedef {import('./types.js').CutOffCategory} CutOffCategory
 * @typedef {import('./types.js').PclItemScore} PclItemScore
 */

const CUT_OFF = 33;
const ITEM_COUNT = 20;

/** Items rated 2 or more that the DSM-5 pattern needs from each cluster. */
const PATTERN = { b: 1, c: 1, d: 2, e: 2 };
const CLUSTERS = ['b', 'c', 'd', 'e'];

/**
 * The item scores of each cluster.
 * @param {AssessmentData} d
 * @returns {{b: PclItemScore[], c: PclItemScore[], d: PclItemScore[], e: PclItemScore[]}}
 */
function clusterItems(d) {
  return {
    b: Object.values(d.clusterBIntrusion),
    c: Object.values(d.clusterCAvoidance),
    d: Object.values(d.clusterDNegativeAlterations),
    e: Object.values(d.clusterEArousalReactivity)
  };
}

/** @param {PclItemScore[]} items */
function sum(items) {
  return items.reduce((acc, v) => acc + (v ?? 0), 0);
}

/** @param {PclItemScore[]} items */
function answered(items) {
  return items.filter((v) => v !== null && v !== undefined).length;
}

/**
 * Per-cluster sums, `null` for a cluster with an unanswered item.
 * @param {AssessmentData} d
 * @returns {ClusterScores}
 */
function computeClusterScores(d) {
  const items = clusterItems(d);
  const score = (cluster) =>
    answered(cluster) === cluster.length ? sum(cluster) : null;
  return { b: score(items.b), c: score(items.c), d: score(items.d), e: score(items.e) };
}

/**
 * The cut-off result, or '' while an unanswered item could still change
 * "below" to "at or above".
 * @param {number} answeredTotal
 * @param {boolean} complete
 * @returns {CutOffCategory}
 */
function categorise(answeredTotal, complete) {
  if (answeredTotal >= CUT_OFF) return 'At or above cut-off';
  return complete ? 'Below cut-off' : '';
}

/**
 * DSM-5 symptom pattern: `true` once met, `false` once it cannot be met, and
 * `null` while that depends on unanswered items.
 * @param {AssessmentData} d
 * @returns {boolean | null}
 */
function meetsDsm5Pattern(d) {
  const items = clusterItems(d);
  const endorsed = (cluster) => cluster.filter((v) => (v ?? 0) >= 2).length;
  if (CLUSTERS.every((c) => endorsed(items[c]) >= PATTERN[c])) return true;
  const possible = CLUSTERS.every(
    (c) => endorsed(items[c]) + items[c].length - answered(items[c]) >= PATTERN[c]
  );
  return possible ? null : false;
}

/**
 * Number of the 20 items answered.
 * @param {AssessmentData} d
 */
function answeredItemCount(d) {
  return Object.values(clusterItems(d)).reduce((acc, items) => acc + answered(items), 0);
}

/**
 * @param {AssessmentData} data
 * @returns {Omit<import('./types.js').GradingResult, 'additionalFlags' | 'timestamp'>}
 */
function calculatePcl5(data) {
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
    firedRules: detectFiredRules(answeredTotal, category, provisional, probableDsm5Diagnosis)
  };
}

export {
  CUT_OFF,
  ITEM_COUNT,
  computeClusterScores,
  categorise,
  meetsDsm5Pattern,
  answeredItemCount,
  calculatePcl5
};
