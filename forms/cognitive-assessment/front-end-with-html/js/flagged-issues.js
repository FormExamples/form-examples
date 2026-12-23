import { calculateMMSE, domainBreakdown } from './mmse-grader.js';
import { calculateAge } from './types.js';

// Flagged-issue detection. Independent of overall MMSE category, this
// module raises clinician-facing flags for safety-critical or clinically
// significant alerts: severe impairment, orientation loss, memory deficit,
// language difficulties, attention deficit, safety concerns, functional
// decline, isolated living, no carers, visuospatial failure, young onset.
//
// Mirrors the SvelteKit `flagged-issues.ts` reference.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').AdditionalFlag} AdditionalFlag
 */

/**
 * @param {AssessmentData} data
 * @returns {AdditionalFlag[]}
 */
function detectAdditionalFlags(data) {
  /** @type {AdditionalFlag[]} */
  const flags = [];
  const { mmseScore, highestTotal, answeredCount } = calculateMMSE(data);
  // A deficit is flagged once it is certain, whatever the unanswered items turn out to be.
  const [time, place, registration, attention, recall, language] = domainBreakdown(data);
  const points = (d) => `${d.scored === null ? 'at most ' : ''}${d.highest}/${d.max}`;

  // ─── Severe cognitive impairment ────────────────────────
  if (highestTotal <= 9) {
    flags.push({
      id: 'FLAG-SEVERE-001',
      category: 'Severe Impairment',
      message: `MMSE score ${mmseScore === null ? 'at most ' : ''}${highestTotal}/30, below 10 - urgent specialist review recommended`,
      priority: 'high'
    });
  }

  // ─── Orientation loss (time) ────────────────────────────
  if (time.highest <= 1) {
    flags.push({
      id: 'FLAG-ORIENT-TIME-001',
      category: 'Orientation Loss',
      message: `Significant temporal disorientation (time orientation score: ${points(time)}) - assess for delirium or progressive dementia`,
      priority: 'high'
    });
  }

  // ─── Orientation loss (place) ───────────────────────────
  if (place.highest <= 1) {
    flags.push({
      id: 'FLAG-ORIENT-PLACE-001',
      category: 'Orientation Loss',
      message: `Significant spatial disorientation (place orientation score: ${points(place)}) - assess for delirium or advanced dementia`,
      priority: 'high'
    });
  }

  // ─── Complete memory deficit (recall 0/3) ───────────────
  if (recall.highest === 0) {
    flags.push({
      id: 'FLAG-MEMORY-001',
      category: 'Memory Deficit',
      message: 'Complete recall failure (0/3 objects recalled) - significant short-term memory impairment',
      priority: 'high'
    });
  }

  // ─── Registration failure ───────────────────────────────
  if (registration.highest <= 1) {
    flags.push({
      id: 'FLAG-MEMORY-002',
      category: 'Memory Deficit',
      message: `Poor registration (${points(registration)}) - possible attention or encoding deficit`,
      priority: 'medium'
    });
  }

  // ─── Language difficulties ──────────────────────────────
  if (language.highest <= 3) {
    flags.push({
      id: 'FLAG-LANGUAGE-001',
      category: 'Language Difficulty',
      message: `Significant language impairment (${points(language)}) - assess for aphasia or frontotemporal involvement`,
      priority: 'medium'
    });
  }

  // ─── Naming failure (both items failed) ─────────────────
  if (data.languageScores.naming1 === 0 && data.languageScores.naming2 === 0) {
    flags.push({
      id: 'FLAG-LANGUAGE-002',
      category: 'Language Difficulty',
      message: 'Unable to name common objects - possible anomic aphasia',
      priority: 'medium'
    });
  }

  // ─── Attention & calculation deficit ─────────────────────
  if (attention.highest === 0) {
    flags.push({
      id: 'FLAG-ATTENTION-001',
      category: 'Attention Deficit',
      message: 'Complete attention/calculation failure (0/5) - assess for delirium, depression, or significant cognitive decline',
      priority: 'high'
    });
  }

  // ─── Safety concerns documented ─────────────────────────
  if ((data.functionalHistory.safetyConerns || '').trim().length > 0) {
    flags.push({
      id: 'FLAG-SAFETY-001',
      category: 'Safety Concern',
      message: `Safety concerns reported: ${data.functionalHistory.safetyConerns}`,
      priority: 'high'
    });
  }

  // ─── Functional decline with cognitive impairment ────────
  const adls = [
    data.functionalHistory.adlBathing,
    data.functionalHistory.adlDressing,
    data.functionalHistory.adlMeals,
    data.functionalHistory.adlMedications,
    data.functionalHistory.adlFinances,
    data.functionalHistory.adlTransport
  ];
  const dependentCount = adls.filter(
    (a) => a === 'fully-dependent' || a === 'needs-significant-help'
  ).length;

  if (dependentCount >= 3 && highestTotal <= 23) {
    flags.push({
      id: 'FLAG-FUNCTIONAL-001',
      category: 'Functional Decline',
      message: `Significant functional dependency (${dependentCount}/6 ADLs impaired) with cognitive impairment - consider safeguarding and care package review`,
      priority: 'high'
    });
  }

  // ─── Lives alone with impairment ────────────────────────
  if (data.functionalHistory.livingArrangement === 'alone' && highestTotal <= 17) {
    flags.push({
      id: 'FLAG-LIVING-001',
      category: 'Living Situation',
      message: 'Patient lives alone with severe cognitive impairment - assess safety and consider supported living',
      priority: 'high'
    });
  }

  // ─── No carers available ────────────────────────────────
  if (data.functionalHistory.carersAvailable === 'no' && highestTotal <= 23) {
    flags.push({
      id: 'FLAG-CARER-001',
      category: 'Support Network',
      message: 'No carers available for patient with cognitive impairment - refer to social services',
      priority: 'medium'
    });
  }

  // ─── Visuospatial failure ───────────────────────────────
  if (data.visuospatialScores.copying === 0) {
    flags.push({
      id: 'FLAG-VISUOSPATIAL-001',
      category: 'Visuospatial Deficit',
      message: 'Unable to copy intersecting pentagons - possible parietal lobe involvement',
      priority: 'medium'
    });
  }

  // ─── Young onset (under 65) ─────────────────────────────
  const age = calculateAge(data.demographics.dateOfBirth);
  if (age !== null && age < 65 && highestTotal <= 23) {
    flags.push({
      id: 'FLAG-YOUNG-001',
      category: 'Young Onset',
      message: `Patient age ${age} with cognitive impairment - consider early-onset dementia differential and specialist referral`,
      priority: 'high'
    });
  }

  // ─── Unanswered items ───────────────────────────────────
  if (answeredCount < 30) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete MMSE',
      message: `${30 - answeredCount} of 30 MMSE items unanswered - the total is given only when every item is answered`,
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectAdditionalFlags };
