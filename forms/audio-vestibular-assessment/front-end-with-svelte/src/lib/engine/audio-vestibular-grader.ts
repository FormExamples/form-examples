// Audio-Vestibular Assessment grader. Pure functions: take an `AssessmentData`
// object, return per-ear PTA averages, the better-ear PTA, the WHO hearing-loss
// grade, inter-aural asymmetry, the DHI total (0-100) with per-subscale
// subtotals and handicap level, and the clinician-facing flags.

import type { AssessmentData, DhiFiredItem, EarThresholds, GradingResult } from './types';
import {
  DHI_ITEMS,
  bandForRange,
  calculatePtaFromThresholds,
  classifyDhiHandicap,
  classifyHearingLossGrade,
  dhiAnswerScore,
  ptaRange
} from './rules';
import { detectAdditionalFlags } from './flagged-issues';

/**
 * Difference between the ears in dB, averaged over the frequencies measured in
 * both, so that an asymmetry shows before the audiogram is finished.
 */
export function interAuralAsymmetry(right: EarThresholds, left: EarThresholds): number | null {
  const rightPta = calculatePtaFromThresholds(right);
  const leftPta = calculatePtaFromThresholds(left);
  if (rightPta !== null && leftPta !== null) {
    return Math.round(Math.abs(rightPta - leftPta) * 10) / 10;
  }
  const differences: number[] = [];
  for (const hz of ['hz500', 'hz1000', 'hz2000', 'hz4000'] as const) {
    const r = right[hz];
    const l = left[hz];
    if (r !== null && l !== null) differences.push(r - l);
  }
  if (differences.length === 0) return null;
  const mean = differences.reduce((a, b) => a + b, 0) / differences.length;
  return Math.round(Math.abs(mean) * 10) / 10;
}

/**
 * Compute pure-tone audiometry results: per-ear PTAs, better-ear PTA,
 * asymmetry, and the WHO hearing-loss grade.
 *
 * A PTA needs all four frequencies, and the better ear needs both ears. Until
 * then the PTA is null and the grade is the least severe still possible.
 */
export function calculatePureToneAudiometry(data: AssessmentData) {
  const right = data.pureToneAudiometry.rightEar.airConduction;
  const left = data.pureToneAudiometry.leftEar.airConduction;
  const rightPta = calculatePtaFromThresholds(right);
  const leftPta = calculatePtaFromThresholds(left);
  const betterEarPta = rightPta !== null && leftPta !== null ? Math.min(rightPta, leftPta) : null;

  const rightRange = ptaRange(right);
  const leftRange = ptaRange(left);
  const rightGrade = bandForRange(rightRange, classifyHearingLossGrade, 'normal');
  const leftGrade = bandForRange(leftRange, classifyHearingLossGrade, 'normal');
  const betterGrade = bandForRange(
    {
      min: Math.min(rightRange.min, leftRange.min),
      max: Math.min(rightRange.max, leftRange.max)
    },
    classifyHearingLossGrade,
    'normal'
  );

  return {
    rightPta,
    leftPta,
    betterEarPta,
    asymmetry: interAuralAsymmetry(right, left),
    hearingLossGrade: betterGrade.band,
    hearingLossProvisional: betterGrade.provisional,
    rightHearingLossGrade: rightGrade.band,
    rightHearingLossProvisional: rightGrade.provisional,
    leftHearingLossGrade: leftGrade.band,
    leftHearingLossProvisional: leftGrade.provisional
  };
}

/**
 * Compute the Dizziness Handicap Inventory total, per-subscale subtotals
 * (functional / emotional / physical), and the handicap level.
 *
 * The total and each subtotal are null until every item in them is answered.
 * `minimumTotal` is the lowest total still possible.
 */
export function calculateDhi(data: AssessmentData) {
  const answers = data.dizzinessHandicapInventory || {};
  const firedItems: DhiFiredItem[] = DHI_ITEMS.map((item) => {
    const answer = answers['q' + item.num] || '';
    return {
      id: 'DHI-' + String(item.num).padStart(2, '0'),
      num: item.num,
      subscale: item.subscale,
      text: item.text,
      answer,
      score: dhiAnswerScore(answer)
    };
  });

  const sum = (items: DhiFiredItem[]) => items.reduce((total, i) => total + i.score, 0);
  const totalWhenComplete = (items: DhiFiredItem[]) =>
    items.every((i) => i.answer !== '') ? sum(items) : null;
  const subscale = (letter: string) =>
    totalWhenComplete(firedItems.filter((i) => i.subscale === letter));

  const answeredCount = firedItems.filter((i) => i.answer !== '').length;
  const minimumTotal = sum(firedItems);
  const maximumTotal = minimumTotal + 4 * (DHI_ITEMS.length - answeredCount);
  const level = bandForRange(
    { min: minimumTotal, max: maximumTotal },
    classifyDhiHandicap,
    'no-handicap'
  );

  return {
    total: totalWhenComplete(firedItems),
    minimumTotal,
    answeredCount,
    functional: subscale('F'),
    emotional: subscale('E'),
    physical: subscale('P'),
    handicapLevel: level.band,
    provisional: level.provisional,
    firedItems
  };
}

/**
 * Run the entire audio-vestibular grading pipeline against the supplied
 * assessment data and produce a flat `GradingResult` object.
 */
export function grade(data: AssessmentData): GradingResult {
  const pta = calculatePureToneAudiometry(data);
  const dhi = calculateDhi(data);
  const result: GradingResult = {
    rightPta: pta.rightPta,
    leftPta: pta.leftPta,
    betterEarPta: pta.betterEarPta,
    asymmetry: pta.asymmetry,
    hearingLossGrade: pta.hearingLossGrade,
    hearingLossProvisional: pta.hearingLossProvisional,
    rightHearingLossGrade: pta.rightHearingLossGrade,
    rightHearingLossProvisional: pta.rightHearingLossProvisional,
    leftHearingLossGrade: pta.leftHearingLossGrade,
    leftHearingLossProvisional: pta.leftHearingLossProvisional,
    dhiTotal: dhi.total,
    dhiMinimumTotal: dhi.minimumTotal,
    dhiAnsweredCount: dhi.answeredCount,
    dhiFunctional: dhi.functional,
    dhiEmotional: dhi.emotional,
    dhiPhysical: dhi.physical,
    dhiHandicapLevel: dhi.handicapLevel,
    dhiProvisional: dhi.provisional,
    dhiFiredItems: dhi.firedItems,
    additionalFlags: [],
    timestamp: new Date().toISOString()
  };
  result.additionalFlags = detectAdditionalFlags(data, result);
  return result;
}
