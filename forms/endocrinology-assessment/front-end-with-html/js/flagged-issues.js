import { axisRules, validNum } from './rules.js';

// Flagged-issue detection for the endocrinology assessment.
//
// Independent of axis grading, this module raises clinician-facing flags
// for urgent/high-priority conditions: severe biochemical abnormalities,
// hyperprolactinaemia with visual disturbance, adrenal insufficiency,
// thyroid storm features, severe hypercalcaemia, fragility fracture
// history, current steroid use, and lifestyle/family-history items.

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

  // ─── Thyroid alerts ───────────────────────────────────────
  const t = data.thyroidAxis;
  const thyroxineHigh = (validNum(t.ft4) && t.ft4 > 25) || (validNum(t.ft3) && t.ft3 > 6.5);
  if (validNum(t.tsh) && t.tsh < 0.1 && thyroxineHigh) {
    flags.push({
      id: 'FLAG-THY-001',
      category: 'Thyroid',
      message: 'Suppressed TSH with elevated FT4 or FT3 — overt thyrotoxicosis; assess for thyroid storm.',
      priority: 'critical'
    });
  }
  if (validNum(t.tsh) && t.tsh > 10) {
    let advice = 'measure FT4 before deciding on treatment; one TSH result is not enough.';
    if (validNum(t.ft4) && t.ft4 < 9) {
      advice = 'low FT4 confirms overt hypothyroidism; offer levothyroxine and titrate.';
    } else if (validNum(t.ft4)) {
      advice =
        'FT4 not low, so subclinical; repeat after 3 months and consider levothyroxine only if TSH is still 10 or higher.';
    }
    flags.push({
      id: 'FLAG-THY-002',
      category: 'Thyroid',
      message: `TSH ${t.tsh} mIU/L — ${advice}`,
      priority: 'high'
    });
  }
  if (t.antibodiesPositive === 'yes') {
    flags.push({
      id: 'FLAG-THY-003',
      category: 'Thyroid',
      message: 'Positive thyroid autoantibodies — autoimmune thyroid disease likely.',
      priority: 'medium'
    });
  }

  // ─── Adrenal alerts ───────────────────────────────────────
  const a = data.adrenalAxis;
  if (validNum(a.morningCortisol) && a.morningCortisol < 150) {
    flags.push({
      id: 'FLAG-ADR-001',
      category: 'Adrenal',
      message: `Morning cortisol ${a.morningCortisol} nmol/L — adrenal insufficiency suspected; refer to endocrinology and arrange short Synacthen test.`,
      priority: 'critical'
    });
  }
  if (validNum(a.morningCortisol) && a.morningCortisol >= 150 && a.morningCortisol <= 300) {
    flags.push({
      id: 'FLAG-ADR-004',
      category: 'Adrenal',
      message: `Morning cortisol ${a.morningCortisol} nmol/L — adrenal insufficiency is neither likely nor excluded; consider repeating the test, and seek endocrinology advice if it stays at 150 to 300.`,
      priority: 'medium'
    });
  }
  if (a.hyperpigmentation === 'yes' && a.posturalHypotension === 'yes') {
    flags.push({
      id: 'FLAG-ADR-002',
      category: 'Adrenal',
      message: 'Hyperpigmentation with postural hypotension — Addison\u2019s disease screen recommended.',
      priority: 'high'
    });
  }
  if (a.cushingoidFeatures === 'yes') {
    flags.push({
      id: 'FLAG-ADR-003',
      category: 'Adrenal',
      message: 'Cushingoid features — overnight dexamethasone suppression or 24-hour urinary cortisol indicated.',
      priority: 'high'
    });
  }

  // ─── Glucose alerts ───────────────────────────────────────
  const g = data.glucoseMetabolism;
  if (g.hba1c !== null && g.hba1c >= 75) {
    flags.push({
      id: 'FLAG-GLU-001',
      category: 'Glucose',
      message: `HbA1c ${g.hba1c} mmol/mol — markedly poor glycaemic control; urgent step-up required.`,
      priority: 'high'
    });
  }
  if (g.randomGlucose !== null && g.randomGlucose >= 20) {
    flags.push({
      id: 'FLAG-GLU-002',
      category: 'Glucose',
      message: `Random glucose ${g.randomGlucose} mmol/L — assess for hyperosmolar / DKA.`,
      priority: 'critical'
    });
  }
  if (g.hypoglycaemiaEpisodes === 'yes') {
    flags.push({
      id: 'FLAG-GLU-003',
      category: 'Glucose',
      message: 'Hypoglycaemic episodes reported — review insulin/sulfonylurea regimen and education.',
      priority: 'high'
    });
  }

  // ─── Pituitary alerts ─────────────────────────────────────
  const p = data.pituitaryFunction;
  if (p.visualDisturbance === 'yes') {
    flags.push({
      id: 'FLAG-PIT-001',
      category: 'Pituitary',
      message: 'Visual disturbance — urgent pituitary MRI and formal visual fields indicated.',
      priority: 'critical'
    });
  }
  if (p.prolactin !== null && p.prolactin > 5000) {
    flags.push({
      id: 'FLAG-PIT-002',
      category: 'Pituitary',
      message: `Prolactin ${p.prolactin} mU/L — macroprolactinoma range; pituitary MRI required.`,
      priority: 'critical'
    });
  }
  if (p.acromegalicFeatures === 'yes') {
    flags.push({
      id: 'FLAG-PIT-003',
      category: 'Pituitary',
      message: 'Acromegalic features — IGF-1 and OGTT suppression test indicated.',
      priority: 'high'
    });
  }

  // ─── Bone & calcium alerts ────────────────────────────────
  const b = data.boneCalcium;
  if (validNum(b.calciumCorrected) && b.calciumCorrected > 3.0) {
    flags.push({
      id: 'FLAG-BON-001',
      category: 'Bone & Calcium',
      message: `Corrected calcium ${b.calciumCorrected} mmol/L — severe hypercalcaemia; admit for IV fluids.`,
      priority: 'critical'
    });
  } else if (validNum(b.calciumCorrected) && b.calciumCorrected > 2.6) {
    flags.push({
      id: 'FLAG-BON-002',
      category: 'Bone & Calcium',
      message: `Corrected calcium ${b.calciumCorrected} mmol/L — hypercalcaemia; investigate primary hyperparathyroidism.`,
      priority: 'high'
    });
  }
  if (validNum(b.calciumCorrected) && b.calciumCorrected < 1.9) {
    flags.push({
      id: 'FLAG-BON-003',
      category: 'Bone & Calcium',
      message: `Corrected calcium ${b.calciumCorrected} mmol/L — severe hypocalcaemia; urgent IV calcium.`,
      priority: 'critical'
    });
  }
  if (b.fragilityFracture === 'yes') {
    flags.push({
      id: 'FLAG-BON-004',
      category: 'Bone & Calcium',
      message: 'Fragility fracture history — DEXA and fracture-risk assessment required.',
      priority: 'high'
    });
  }
  if (validNum(b.vitaminD) && b.vitaminD < 25) {
    flags.push({
      id: 'FLAG-BON-005',
      category: 'Bone & Calcium',
      message: `Vitamin D ${b.vitaminD} nmol/L — deficient; loading dose then maintenance.`,
      priority: 'medium'
    });
  }

  // ─── Reproductive alerts ──────────────────────────────────
  const r = data.reproductiveAxis;
  if (r.galactorrhoea === 'yes') {
    flags.push({
      id: 'FLAG-REP-001',
      category: 'Reproductive',
      message: 'Galactorrhoea reported — measure prolactin, exclude pregnancy and medication causes.',
      priority: 'high'
    });
  }
  if (r.infertility === 'yes') {
    flags.push({
      id: 'FLAG-REP-002',
      category: 'Reproductive',
      message: 'Infertility concern — full reproductive endocrine work-up recommended.',
      priority: 'medium'
    });
  }

  // ─── Medications & lifestyle ──────────────────────────────
  const m = data.medicationsLifestyle;
  if (m.steroidUse === 'yes') {
    flags.push({
      id: 'FLAG-MED-001',
      category: 'Medications',
      message: 'Current systemic steroid use — consider HPA-axis suppression and bone protection.',
      priority: 'high'
    });
  }
  if (m.smoking === 'current') {
    flags.push({
      id: 'FLAG-LIF-001',
      category: 'Lifestyle',
      message: 'Active smoker — increases risk for thyroid eye disease, osteoporosis, and cardiovascular disease.',
      priority: 'medium'
    });
  }
  if (m.familyHistoryEndocrine && m.familyHistoryEndocrine.trim().length > 0) {
    flags.push({
      id: 'FLAG-FAM-001',
      category: 'Family History',
      message: `Family history of endocrine disease: ${m.familyHistoryEndocrine}.`,
      priority: 'low'
    });
  }

  // ─── Demographics / BMI ───────────────────────────────────
  if (data.demographics.bmi !== null && data.demographics.bmi >= 35) {
    flags.push({
      id: 'FLAG-DEM-001',
      category: 'Demographics',
      message: `BMI ${data.demographics.bmi} — severe obesity; metabolic risk amplified.`,
      priority: 'medium'
    });
  }

  // ─── Axes not graded ──────────────────────────────────────
  const ungraded = axisRules.filter((rule) => rule.evaluate(data).status === '');
  if (ungraded.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete',
      message: `Not graded: ${ungraded.map((rule) => rule.axis).join(', ')}. The overall status covers the other axes only.`,
      priority: 'medium'
    });
  }

  // Sort: critical > high > medium > low
  const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectAdditionalFlags };
