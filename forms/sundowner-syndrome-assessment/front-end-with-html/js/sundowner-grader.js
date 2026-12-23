// Sundowner syndrome grader. Pure functions: take an `AssessmentData` object and
// return the CMAI total, the NPI total, the CMAI band and the fired rules.
//
// CMAI total: the sum of 29 items, each 1..7 (range 29..203). NPI total: the sum
// over 12 domains of frequency × severity, or 0 for a domain that is not present
// (range 0..144). A total is given only when every item behind it is answered.
//
// The CMAI bands (29-45, 46-75, 76-120, over 120) are this form's own grouping;
// neither instrument has published severity bands for its total. An unanswered
// CMAI item can only raise the total above 1 point for that item, so the lowest
// band is withheld until all 29 are answered and a higher one is provisional.

import { cmaiItems, npiDomains, npiDomainScore } from './cmai-rules.js';
import { CMAI_ITEM_IDS, severityFromCMAI, severityLabel } from './types.js';

/**
 * Count the rated CMAI items and give the lowest total still possible: an
 * unanswered item cannot score less than 1 ("Never").
 * @param {import('./types.js').AssessmentData} data
 * @returns {{ lowestTotal: number, answered: number }}
 */
function sumCMAI(data) {
  const cmai = data.behaviouralSymptoms?.cmai ?? {};
  let lowestTotal = 0;
  let answered = 0;
  for (const id of CMAI_ITEM_IDS) {
    const v = cmai[id];
    if (typeof v === 'number' && v >= 1 && v <= 7) {
      lowestTotal += v;
      answered++;
    } else {
      lowestTotal += 1;
    }
  }
  return { lowestTotal, answered };
}

/**
 * Sum the answered NPI domains.
 * @param {import('./types.js').AssessmentData} data
 * @returns {{ total: number, answered: number, perDomain: import('./types.js').NPIDomainResult[] }}
 */
function sumNPI(data) {
  const npi = data.behaviouralSymptoms?.npi ?? {};
  const perDomain = npiDomains.map((domain) => ({
    key: domain.key,
    label: domain.label,
    score: npiDomainScore(npi[domain.key]),
    frequency: npi[domain.key]?.frequency ?? 0,
    severity: npi[domain.key]?.severity ?? 0
  }));
  return {
    total: perDomain.reduce((acc, d) => acc + (d.score ?? 0), 0),
    answered: perDomain.filter((d) => d.score !== null).length,
    perDomain
  };
}

/**
 * Grade the sundowner assessment.
 * @param {import('./types.js').AssessmentData} data
 * @returns {Omit<import('./types.js').GradingResult, 'additionalFlags' | 'timestamp'>}
 */
function gradeSundowner(data) {
  const cmaiSum = sumCMAI(data);
  const npiSum = sumNPI(data);
  const cmaiComplete = cmaiSum.answered === CMAI_ITEM_IDS.length;
  const npiComplete = npiSum.answered === npiDomains.length;
  const cmaiScore = cmaiComplete ? cmaiSum.lowestTotal : null;
  const npiScore = npiComplete ? npiSum.total : null;
  const lowestBand = severityFromCMAI(cmaiSum.lowestTotal);
  const severity = !cmaiComplete && lowestBand === 'mild' ? '' : lowestBand;
  const provisional = !cmaiComplete && severity !== '';

  /** @type {import('./types.js').FiredRule[]} */
  const firedRules = [];

  if (severity !== '') {
    firedRules.push({
      id: 'CMAI-BAND',
      category: 'CMAI Total',
      description: `CMAI total ${provisional ? 'at least ' : ''}${cmaiSum.lowestTotal} of 203 (${cmaiSum.answered} of 29 items rated).`,
      detail: `Band: ${severityLabel(severity)}. This form's own grouping, not a published severity scale: 29-45 mild, 46-75 moderate, 76-120 severe, over 120 critical.`
    });
  }

  // Items occurring at least daily (rated 5 or more).
  const dailyItems = cmaiItems.filter((item) => (data.behaviouralSymptoms?.cmai?.[item.id] ?? 0) >= 5);
  if (dailyItems.length > 0) {
    firedRules.push({
      id: 'CMAI-DAILY',
      category: 'CMAI Items',
      description: `${dailyItems.length} CMAI item(s) occurring at least daily.`,
      detail: dailyItems.map((i) => `#${i.number} ${i.label}`).join('; ')
    });
  }

  if (npiScore !== null) {
    firedRules.push({
      id: 'NPI-TOTAL',
      category: 'NPI Total',
      description: `NPI total ${npiScore} of 144 across 12 domains.`,
      detail: `${npiSum.perDomain.filter((d) => (d.score ?? 0) > 0).length} domain(s) present.`
    });
  }

  // A domain score of 4 or more is the usual mark of a clinically significant symptom.
  const elevatedDomains = npiSum.perDomain.filter((d) => (d.score ?? 0) >= 4);
  if (elevatedDomains.length > 0) {
    firedRules.push({
      id: 'NPI-DOMAINS',
      category: 'NPI Domains',
      description: `${elevatedDomains.length} NPI domain(s) with score 4 or more.`,
      detail: elevatedDomains
        .map((d) => `${d.label} (F${d.frequency} x S${d.severity} = ${d.score})`)
        .join('; ')
    });
  }

  return {
    cmaiScore,
    cmaiLowestTotal: cmaiSum.lowestTotal,
    npiScore,
    severity,
    provisional,
    cmaiAnsweredCount: cmaiSum.answered,
    npiAnsweredCount: npiSum.answered,
    npiPerDomain: npiSum.perDomain,
    firedRules
  };
}

export { gradeSundowner, sumCMAI, sumNPI };
