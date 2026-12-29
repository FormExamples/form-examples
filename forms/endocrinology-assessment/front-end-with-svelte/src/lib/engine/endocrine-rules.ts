import type { AssessmentData, AxisRule, AxisStatus } from './types';
import { maxStatus } from './utils';

// Endocrinology axis-grading rules.
//
// Each axis is graded against an AxisStatus value:
//   normal      – clinical and biochemical indices within reference range
//   subclinical – biochemical abnormality without symptoms
//   mild        – mild symptomatic disturbance
//   moderate    – moderate symptomatic disturbance
//   severe      – severe symptomatic disturbance / out-of-range biochemistry
//
// Reference ranges (adult, indicative; clinical context required):
//   TSH         0.4 – 4.0   mIU/L
//   FT4         9   – 25    pmol/L
//   FT3         3.5 – 6.5   pmol/L
//   Cortisol AM >300 insufficiency unlikely, 150 – 300 uncertain, <150 suspected (nmol/L)
//   ACTH        2   – 11    pmol/L
//   HbA1c       <42 normal, 42–47 prediabetes, >=48 diabetes (mmol/mol)
//   Fasting glc <5.6 normal, 5.6–6.9 IFG, >=7.0 diabetes (mmol/L)
//   Prolactin   <500 mU/L (women non-pregnant), <325 (men)
//   IGF-1       age-dependent (12 – 40 nmol/L typical adults)
//   PTH         1.6 – 6.9   pmol/L
//   Vitamin D   >=50 sufficient, 25–49 insufficient, <25 deficient (nmol/L)
//   Ca corrected 2.20 – 2.60 mmol/L

export function validNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

/**
 * Close an axis that has no abnormal finding. It is normal only when its key items
 * are recorded; otherwise it stays ungraded, with a finding that says why.
 */
function settle(
  status: AxisStatus,
  findings: string[],
  keyItems: Record<string, unknown>
): { status: AxisStatus; findings: string[] } {
  if (status) return { status, findings };
  const values = Object.values(keyItems);
  const isBlank = (v: unknown) => v === null || v === undefined || v === '';
  if (values.every((v) => !isBlank(v))) return { status: 'normal', findings };
  const missing = Object.keys(keyItems).filter((k) => isBlank(keyItems[k]));
  return { status: '', findings: [`Not graded: ${missing.join(', ')} not recorded.`] };
}

export const axisRules: AxisRule[] = [
  {
    id: 'AXIS-THY',
    axis: 'Thyroid',
    description: 'Thyroid axis grading from TSH/FT4/FT3 and clinical features.',
    evaluate: (d: AssessmentData) => {
      const findings: string[] = [];
      let status: AxisStatus = '';
      const t = d.thyroidAxis;

      // One TSH result cannot show overt disease: that needs FT4 (or FT3) as well.
      if (validNum(t.tsh)) {
        const ft4Low = validNum(t.ft4) && t.ft4 < 9;
        const thyroxineHigh = (validNum(t.ft4) && t.ft4 > 25) || (validNum(t.ft3) && t.ft3 > 6.5);
        if (t.tsh > 10 && ft4Low) {
          findings.push(`TSH ${t.tsh} mIU/L with low FT4 — overt hypothyroidism.`);
          status = maxStatus(status, 'severe');
        } else if (t.tsh > 10) {
          findings.push(
            !validNum(t.ft4)
              ? `TSH ${t.tsh} mIU/L — markedly raised; FT4 is needed to tell overt from subclinical hypothyroidism.`
              : `TSH ${t.tsh} mIU/L with FT4 not low — subclinical hypothyroidism range.`
          );
          status = maxStatus(status, 'subclinical');
        } else if (t.tsh > 4.0) {
          findings.push(`TSH ${t.tsh} mIU/L — elevated.`);
          status = maxStatus(status, 'subclinical');
        } else if (t.tsh < 0.1 && thyroxineHigh) {
          findings.push(`TSH ${t.tsh} mIU/L with raised FT4 or FT3 — overt hyperthyroidism.`);
          status = maxStatus(status, 'severe');
        } else if (t.tsh < 0.4) {
          findings.push(`TSH ${t.tsh} mIU/L — suppressed.`);
          status = maxStatus(status, 'subclinical');
        }
      }

      if (validNum(t.ft4)) {
        if (t.ft4 < 9) {
          findings.push(`FT4 ${t.ft4} pmol/L — low.`);
          status = maxStatus(status, 'moderate');
        } else if (t.ft4 > 25) {
          findings.push(`FT4 ${t.ft4} pmol/L — high.`);
          status = maxStatus(status, 'moderate');
        }
      }

      if (validNum(t.ft3)) {
        if (t.ft3 < 3.5) {
          findings.push(`FT3 ${t.ft3} pmol/L — low.`);
          status = maxStatus(status, 'moderate');
        } else if (t.ft3 > 6.5) {
          findings.push(`FT3 ${t.ft3} pmol/L — high.`);
          status = maxStatus(status, 'moderate');
        }
      }

      if (t.antibodiesPositive === 'yes') {
        findings.push('Positive thyroid autoantibodies.');
        status = maxStatus(status, 'subclinical');
      }
      if (t.goitre === 'yes') {
        findings.push('Goitre present on examination.');
        status = maxStatus(status, 'mild');
      }

      // Promote subclinical -> mild when symptoms coexist with biochemistry.
      const sx = d.presentingSymptoms;
      const symptomatic =
        sx.heatIntolerance === 'yes' ||
        sx.coldIntolerance === 'yes' ||
        sx.palpitations === 'yes' ||
        sx.tremor === 'yes';
      if (status === 'subclinical' && symptomatic) {
        status = 'mild';
        findings.push('Coexisting thyroid-related symptoms.');
      }

      return settle(status, findings, { TSH: validNum(t.tsh) ? t.tsh : null });
    }
  },
  {
    id: 'AXIS-ADR',
    axis: 'Adrenal',
    description: 'Adrenal axis grading from cortisol/ACTH/aldosterone and clinical features.',
    evaluate: (d: AssessmentData) => {
      const findings: string[] = [];
      let status: AxisStatus = '';
      const a = d.adrenalAxis;

      if (validNum(a.morningCortisol)) {
        if (a.morningCortisol < 150) {
          findings.push(
            `Morning cortisol ${a.morningCortisol} nmol/L — adrenal insufficiency suspected.`
          );
          status = maxStatus(status, 'severe');
        } else if (a.morningCortisol <= 300) {
          findings.push(
            `Morning cortisol ${a.morningCortisol} nmol/L — uncertain (150 to 300); repeat the test.`
          );
          status = maxStatus(status, 'subclinical');
        } else if (a.morningCortisol > 700) {
          findings.push(`Morning cortisol ${a.morningCortisol} nmol/L — elevated.`);
          status = maxStatus(status, 'mild');
        }
      }
      if (validNum(a.acth)) {
        if (a.acth > 22) {
          findings.push(
            `ACTH ${a.acth} pmol/L — elevated (suggests primary adrenal failure or ectopic).`
          );
          status = maxStatus(status, 'moderate');
        } else if (a.acth < 2) {
          findings.push(`ACTH ${a.acth} pmol/L — suppressed.`);
          status = maxStatus(status, 'mild');
        }
      }
      if (a.hyperpigmentation === 'yes') {
        findings.push('Hyperpigmentation on examination.');
        status = maxStatus(status, 'moderate');
      }
      if (a.cushingoidFeatures === 'yes') {
        findings.push('Cushingoid features on examination.');
        status = maxStatus(status, 'moderate');
      }
      if (a.posturalHypotension === 'yes') {
        findings.push('Postural hypotension.');
        status = maxStatus(status, 'mild');
      }

      return settle(status, findings, {
        'morning cortisol': validNum(a.morningCortisol) ? a.morningCortisol : null
      });
    }
  },
  {
    id: 'AXIS-GLU',
    axis: 'Glucose',
    description: 'Glucose metabolism grading from HbA1c, fasting glucose, and history.',
    evaluate: (d: AssessmentData) => {
      const findings: string[] = [];
      let status: AxisStatus = '';
      const g = d.glucoseMetabolism;

      if (validNum(g.hba1c)) {
        if (g.hba1c >= 75) {
          findings.push(`HbA1c ${g.hba1c} mmol/mol — markedly elevated diabetes range.`);
          status = maxStatus(status, 'severe');
        } else if (g.hba1c >= 58) {
          findings.push(`HbA1c ${g.hba1c} mmol/mol — sub-optimally controlled diabetes range.`);
          status = maxStatus(status, 'moderate');
        } else if (g.hba1c >= 48) {
          findings.push(`HbA1c ${g.hba1c} mmol/mol — diabetes range.`);
          status = maxStatus(status, 'mild');
        } else if (g.hba1c >= 42) {
          findings.push(`HbA1c ${g.hba1c} mmol/mol — pre-diabetes range.`);
          status = maxStatus(status, 'subclinical');
        }
      }

      if (validNum(g.fastingGlucose)) {
        if (g.fastingGlucose >= 11.1) {
          findings.push(`Fasting glucose ${g.fastingGlucose} mmol/L — markedly elevated.`);
          status = maxStatus(status, 'severe');
        } else if (g.fastingGlucose >= 7.0) {
          findings.push(`Fasting glucose ${g.fastingGlucose} mmol/L — diabetes range.`);
          status = maxStatus(status, 'moderate');
        } else if (g.fastingGlucose >= 5.6) {
          findings.push(`Fasting glucose ${g.fastingGlucose} mmol/L — impaired fasting glucose.`);
          status = maxStatus(status, 'subclinical');
        }
      }

      if (validNum(g.randomGlucose) && g.randomGlucose >= 11.1) {
        findings.push(`Random glucose ${g.randomGlucose} mmol/L — diabetes range.`);
        status = maxStatus(status, 'moderate');
      }

      if (g.hypoglycaemiaEpisodes === 'yes') {
        findings.push('History of hypoglycaemic episodes.');
        status = maxStatus(status, 'mild');
      }

      if (g.knownDiabetes === 'yes' && status === '') {
        findings.push('Known diabetes — ongoing review required.');
        status = 'mild';
      }

      return settle(status, findings, {
        'HbA1c or fasting glucose': validNum(g.hba1c)
          ? g.hba1c
          : validNum(g.fastingGlucose)
            ? g.fastingGlucose
            : null,
        'known diabetes': g.knownDiabetes
      });
    }
  },
  {
    id: 'AXIS-REP',
    axis: 'Reproductive',
    description: 'Reproductive axis grading from gonadotropins, sex steroids, and history.',
    evaluate: (d: AssessmentData) => {
      const findings: string[] = [];
      let status: AxisStatus = '';
      const r = d.reproductiveAxis;

      if (r.menstrualIrregularity === 'yes') {
        findings.push('Menstrual irregularity reported.');
        status = maxStatus(status, 'mild');
      }
      if (r.infertility === 'yes') {
        findings.push('Infertility concern.');
        status = maxStatus(status, 'moderate');
      }
      if (r.libidoChange === 'yes') {
        findings.push('Libido change reported.');
        status = maxStatus(status, 'mild');
      }
      if (r.galactorrhoea === 'yes') {
        findings.push('Galactorrhoea reported.');
        status = maxStatus(status, 'moderate');
      }
      if (validNum(r.fsh) && r.fsh > 25) {
        findings.push(`FSH ${r.fsh} IU/L — suggests primary gonadal failure.`);
        status = maxStatus(status, 'moderate');
      }
      if (validNum(r.lh) && r.lh > 25) {
        findings.push(`LH ${r.lh} IU/L — elevated.`);
        status = maxStatus(status, 'mild');
      }
      if (d.demographics.sex === 'male' && validNum(r.testosterone) && r.testosterone < 8) {
        findings.push(`Testosterone ${r.testosterone} nmol/L — low (hypogonadism range).`);
        status = maxStatus(status, 'moderate');
      }
      if (d.demographics.sex === 'female' && validNum(r.testosterone) && r.testosterone > 2.5) {
        findings.push(`Testosterone ${r.testosterone} nmol/L — elevated for female reference.`);
        status = maxStatus(status, 'mild');
      }

      return settle(status, findings, {
        ...(d.demographics.sex === 'male'
          ? {}
          : { 'menstrual irregularity': r.menstrualIrregularity }),
        ...(validNum(r.testosterone) && !d.demographics.sex ? { sex: d.demographics.sex } : {}),
        infertility: r.infertility,
        'libido change': r.libidoChange,
        galactorrhoea: r.galactorrhoea
      });
    }
  },
  {
    id: 'AXIS-PIT',
    axis: 'Pituitary',
    description: 'Pituitary grading from prolactin/IGF-1/GH and visual / mass effect features.',
    evaluate: (d: AssessmentData) => {
      const findings: string[] = [];
      let status: AxisStatus = '';
      const p = d.pituitaryFunction;

      if (validNum(p.prolactin)) {
        if (p.prolactin > 5000) {
          findings.push(`Prolactin ${p.prolactin} mU/L — macroprolactinoma range.`);
          status = maxStatus(status, 'severe');
        } else if (p.prolactin > 1000) {
          findings.push(`Prolactin ${p.prolactin} mU/L — prolactinoma range.`);
          status = maxStatus(status, 'moderate');
        } else if (p.prolactin > 500) {
          findings.push(`Prolactin ${p.prolactin} mU/L — mildly elevated.`);
          status = maxStatus(status, 'mild');
        }
      }
      if (validNum(p.igf1) && p.igf1 > 50) {
        findings.push(`IGF-1 ${p.igf1} nmol/L — elevated (acromegaly screening).`);
        status = maxStatus(status, 'moderate');
      }
      if (validNum(p.growthHormone) && p.growthHormone > 5) {
        findings.push(`GH ${p.growthHormone} ng/mL — elevated.`);
        status = maxStatus(status, 'mild');
      }
      if (p.visualDisturbance === 'yes') {
        findings.push('Visual disturbance — possible chiasmal compression.');
        status = maxStatus(status, 'severe');
      }
      if (p.headaches === 'yes') {
        findings.push('Headaches reported.');
        status = maxStatus(status, 'mild');
      }
      if (p.acromegalicFeatures === 'yes') {
        findings.push('Acromegalic features on examination.');
        status = maxStatus(status, 'moderate');
      }

      return settle(status, findings, {
        prolactin: validNum(p.prolactin) ? p.prolactin : null,
        'visual disturbance': p.visualDisturbance
      });
    }
  },
  {
    id: 'AXIS-BON',
    axis: 'Bone & Calcium',
    description: 'Bone and calcium grading from PTH, vitamin D, calcium, and skeletal events.',
    evaluate: (d: AssessmentData) => {
      const findings: string[] = [];
      let status: AxisStatus = '';
      const b = d.boneCalcium;

      if (validNum(b.calciumCorrected)) {
        if (b.calciumCorrected > 3.0 || b.calciumCorrected < 1.9) {
          findings.push(`Corrected calcium ${b.calciumCorrected} mmol/L — markedly out of range.`);
          status = maxStatus(status, 'severe');
        } else if (b.calciumCorrected > 2.6) {
          findings.push(`Corrected calcium ${b.calciumCorrected} mmol/L — hypercalcaemia.`);
          status = maxStatus(status, 'moderate');
        } else if (b.calciumCorrected < 2.2) {
          findings.push(`Corrected calcium ${b.calciumCorrected} mmol/L — hypocalcaemia.`);
          status = maxStatus(status, 'moderate');
        }
      }
      if (validNum(b.pth)) {
        if (b.pth > 6.9) {
          findings.push(`PTH ${b.pth} pmol/L — elevated.`);
          status = maxStatus(status, 'mild');
        } else if (b.pth < 1.6) {
          findings.push(`PTH ${b.pth} pmol/L — suppressed.`);
          status = maxStatus(status, 'mild');
        }
      }
      if (validNum(b.vitaminD)) {
        if (b.vitaminD < 25) {
          findings.push(`Vitamin D ${b.vitaminD} nmol/L — deficient.`);
          status = maxStatus(status, 'moderate');
        } else if (b.vitaminD < 50) {
          findings.push(`Vitamin D ${b.vitaminD} nmol/L — insufficient.`);
          status = maxStatus(status, 'mild');
        }
      }
      if (b.fragilityFracture === 'yes') {
        findings.push('Fragility fracture history.');
        status = maxStatus(status, 'moderate');
      }
      if (b.bonePain === 'yes') {
        findings.push('Bone pain reported.');
        status = maxStatus(status, 'mild');
      }

      return settle(status, findings, {
        'corrected calcium': validNum(b.calciumCorrected) ? b.calciumCorrected : null
      });
    }
  }
];
