import { calculateAge, hasEstablishedCvd, hba1cMmolMol } from './utils.js';

// SCORE2-Diabetes: 10-year risk of fatal and non-fatal cardiovascular disease in
// type 2 diabetes, recalibrated to four European risk regions, and the ESC 2023
// risk categories. Source: doc/score2-diabetes-equation.md.
// `src/lib/engine/score2-diabetes.ts` holds the same equation. Pure functions.

/** Coefficients of the linear predictor, and 10-year baseline survival. */
const MODEL = {
  male: {
    age: 0.5368,
    smoker: 0.4774,
    sbp: 0.1322,
    diabetes: 0.6457,
    totalChol: 0.1102,
    hdlChol: -0.1087,
    ageSmoker: -0.0672,
    ageSbp: -0.0268,
    ageDiabetes: -0.0983,
    ageTotalChol: -0.0181,
    ageHdlChol: 0.0095,
    ageAtDiagnosis: -0.0998,
    hba1c: 0.0955,
    egfr: -0.0591,
    egfrSquared: 0.0058,
    ageHba1c: -0.0134,
    ageEgfr: 0.0115,
    baselineSurvival: 0.9605
  },
  female: {
    age: 0.6624,
    smoker: 0.6139,
    sbp: 0.1421,
    diabetes: 0.8096,
    totalChol: 0.1127,
    hdlChol: -0.1568,
    ageSmoker: -0.1122,
    ageSbp: -0.0167,
    ageDiabetes: -0.1272,
    ageTotalChol: -0.02,
    ageHdlChol: 0.0186,
    ageAtDiagnosis: -0.118,
    hba1c: 0.1173,
    egfr: -0.064,
    egfrSquared: 0.0062,
    ageHba1c: -0.0196,
    ageEgfr: 0.0169,
    baselineSurvival: 0.9776
  }
};

/** Recalibration to the risk regions: [scale 1, scale 2]. */
const REGION_SCALES = {
  male: {
    low: [-0.5699, 0.7476],
    moderate: [-0.1565, 0.8009],
    high: [0.3207, 0.936],
    veryHigh: [0.5836, 0.8294]
  },
  female: {
    low: [-0.738, 0.7019],
    moderate: [-0.3143, 0.7701],
    high: [0.571, 0.9369],
    veryHigh: [0.9412, 0.8329]
  }
};

/** The ages the score covers. */
const AGE_LIMITS = [40, 79];

/** The equation for known inputs. Returns a percentage, to one decimal place. */
function score2DiabetesPercent(x) {
  const m = MODEL[x.sex];
  const age = (x.age - 60) / 5;
  const smoker = x.smoker ? 1 : 0;
  const sbp = (x.sbp - 120) / 20;
  const totalChol = x.totalChol - 6;
  const hdlChol = (x.hdlChol - 1.3) / 0.5;
  const ageAtDiagnosis = (x.ageAtDiagnosis - 50) / 5;
  const hba1c = (x.hba1c - 31) / 9.34;
  const egfr = (Math.log(x.egfr) - 4.5) / 0.15;

  const sum =
    m.age * age +
    m.smoker * smoker +
    m.sbp * sbp +
    m.diabetes +
    m.totalChol * totalChol +
    m.hdlChol * hdlChol +
    m.ageSmoker * age * smoker +
    m.ageSbp * age * sbp +
    m.ageDiabetes * age +
    m.ageTotalChol * age * totalChol +
    m.ageHdlChol * age * hdlChol +
    m.ageAtDiagnosis * ageAtDiagnosis +
    m.hba1c * hba1c +
    m.egfr * egfr +
    m.egfrSquared * egfr * egfr +
    m.ageHba1c * age * hba1c +
    m.ageEgfr * age * egfr;

  const uncalibrated = 1 - Math.pow(m.baselineSurvival, Math.exp(sum));
  const [scale1, scale2] = REGION_SCALES[x.sex][x.region];
  const calibrated =
    1 - Math.exp(-Math.exp(scale1 + scale2 * Math.log(-Math.log(1 - uncalibrated))));
  return Math.round(calibrated * 1000) / 10;
}

/** A measurement counts as answered only when it is a number above zero. */
function measured(value) {
  return value !== null && value > 0 ? value : null;
}

/** Age at diagnosis as entered, or worked out from the duration of diabetes. */
function ageAtDiagnosis(data, age) {
  const { ageAtDiagnosis: entered, diabetesDurationYears } = data.diabetesHistory;
  if (entered !== null) return entered;
  return age === null || diabetesDurationYears === null ? null : age - diabetesDurationYears;
}

/**
 * The score's inputs. An unanswered input is null: it is never replaced by a
 * normal value. HbA1c without its unit counts as unanswered, because 7 % and
 * 7 mmol/mol are far apart.
 */
function scoreInputs(data) {
  const { sex } = data.patientDemographics;
  const { smokingStatus } = data.lifestyleFactors;
  const { riskRegion } = data.riskAssessmentSummary;
  const age = calculateAge(data.patientDemographics.dateOfBirth);
  return {
    age,
    sex: sex === 'male' || sex === 'female' ? sex : null,
    ageAtDiagnosis: ageAtDiagnosis(data, age),
    hba1c: data.diabetesHistory.hba1cUnit === '' ? null : measured(hba1cMmolMol(data)),
    sbp: measured(data.bloodPressure.systolicBp),
    totalChol: measured(data.lipidProfile.totalCholesterol),
    hdlChol: measured(data.lipidProfile.hdlCholesterol),
    egfr: measured(data.renalFunction.egfr),
    smoker: smokingStatus === '' ? null : smokingStatus === 'current',
    region: riskRegion in REGION_SCALES.male ? riskRegion : null
  };
}

const ITEM_NAMES = {
  age: 'date of birth',
  sex: 'sex',
  ageAtDiagnosis: 'age at diagnosis',
  hba1c: 'HbA1c and its unit',
  sbp: 'systolic blood pressure',
  totalChol: 'total cholesterol',
  hdlChol: 'HDL cholesterol',
  egfr: 'eGFR',
  smoker: 'smoking status',
  region: 'risk region'
};

/**
 * Findings that make the category very high without the score (ESC 2023):
 * established cardiovascular disease, or severe target-organ damage.
 */
function veryHighReasons(data) {
  const reasons = [];
  if (hasEstablishedCvd(data)) reasons.push('established cardiovascular disease');

  const { egfr, urineAcr, proteinuria } = data.renalFunction;
  const severelyRaisedAcr =
    (urineAcr !== null && urineAcr > 30) || proteinuria === 'macroalbuminuria';
  const raisedAcr =
    severelyRaisedAcr || (urineAcr !== null && urineAcr >= 3) || proteinuria === 'microalbuminuria';
  if (egfr !== null && egfr < 45) reasons.push('eGFR below 45');
  if (egfr !== null && egfr >= 45 && egfr < 60 && raisedAcr) {
    reasons.push('eGFR 45-59 with albuminuria');
  }
  if (severelyRaisedAcr) reasons.push('urine ACR above 30 mg/mmol');

  const { retinopathyStatus, neuropathySymptoms, monofilamentTest } = data.complicationsScreening;
  const retinopathy = ['background', 'preProliferative', 'proliferative', 'maculopathy'].includes(
    retinopathyStatus
  );
  const neuropathy = neuropathySymptoms === 'yes' || monofilamentTest === 'abnormal';
  if (raisedAcr && retinopathy && neuropathy) {
    reasons.push('microvascular disease at three sites');
  }
  return reasons;
}

/** Why the score does not apply to this patient, in words. */
function reasonsNotApplicable(data, inputs) {
  const reasons = [];
  const { diabetesType } = data.diabetesHistory;
  if (diabetesType !== '' && diabetesType !== 'type2') {
    reasons.push('diabetes other than type 2');
  }
  if (inputs.age !== null && (inputs.age < AGE_LIMITS[0] || inputs.age > AGE_LIMITS[1])) {
    reasons.push(`age outside ${AGE_LIMITS[0]}-${AGE_LIMITS[1]} years`);
  }
  if (
    inputs.age !== null &&
    inputs.ageAtDiagnosis !== null &&
    (inputs.ageAtDiagnosis < 0 || inputs.ageAtDiagnosis > inputs.age)
  ) {
    reasons.push('an age at diagnosis that does not fit the date of birth');
  }
  return reasons;
}

/**
 * The lowest risk the unanswered inputs still allow, within wide limits. Between
 * the values tried the sum is linear in every input except eGFR, where the values
 * are close enough together for the curve not to matter.
 */
function lowestPossibleRisk(inputs) {
  let cases = [inputs];
  const vary = (key, values) => {
    if (inputs[key] === null) {
      cases = cases.flatMap((c) => values(c).map((v) => ({ ...c, [key]: v })));
    }
  };
  vary('sex', () => ['male', 'female']);
  vary('region', () => ['low', 'moderate', 'high', 'veryHigh']);
  vary('age', (c) => [Math.min(Math.max(AGE_LIMITS[0], c.ageAtDiagnosis ?? 0), AGE_LIMITS[1]), AGE_LIMITS[1]]);
  vary('ageAtDiagnosis', (c) => [20, c.age]);
  vary('hba1c', () => [20, 150]);
  vary('sbp', () => [80, 220]);
  vary('totalChol', () => [2, 12]);
  vary('hdlChol', () => [0.5, 3.5]);
  vary('egfr', () => [45, 60, 75, 90, 100, 110, 120, 130, 140]);
  vary('smoker', () => [false, true]);
  return Math.min(...cases.map(score2DiabetesPercent));
}

function categoryFor(percent) {
  if (percent < 5) return 'low';
  if (percent < 10) return 'moderate';
  if (percent < 20) return 'high';
  return 'veryHigh';
}

/**
 * The 10-year risk and the ESC 2023 risk category.
 *
 * Established cardiovascular disease and severe target-organ damage are very high
 * risk without a percentage. Otherwise there is no percentage while an input is
 * unanswered, or when the score does not apply; the category is then '' unless the
 * answers so far already reach one above low, which is shown as provisional.
 */
function estimateScore2Diabetes(data) {
  const inputs = scoreInputs(data);
  const result = {
    riskCategory: '',
    provisional: false,
    tenYearRiskPercent: null,
    veryHighReasons: veryHighReasons(data),
    missingItems: [],
    notApplicable: []
  };
  if (result.veryHighReasons.length > 0) {
    result.riskCategory = 'veryHigh';
    return result;
  }

  result.notApplicable = reasonsNotApplicable(data, inputs);
  if (result.notApplicable.length > 0) return result;

  result.missingItems = Object.keys(ITEM_NAMES)
    .filter((key) => inputs[key] === null)
    .map((key) => ITEM_NAMES[key]);
  if (data.diabetesHistory.diabetesType === '') result.missingItems.unshift('type of diabetes');

  if (result.missingItems.length > 0) {
    const lowest = categoryFor(lowestPossibleRisk(inputs));
    if (lowest !== 'low') {
      result.riskCategory = lowest;
      result.provisional = true;
    }
    return result;
  }

  result.tenYearRiskPercent = score2DiabetesPercent(inputs);
  result.riskCategory = categoryFor(result.tenYearRiskPercent);
  return result;
}

export { estimateScore2Diabetes, score2DiabetesPercent };
