// Pure utility functions for the Gerontology Assessment.
// Mirrors `src/lib/engine/utils.ts` from the SvelteKit reference.

/** Calculate BMI from weight (kg) and height (cm). Returns null if invalid. */
function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

/** Get BMI category label. */
function bmiCategory(bmi) {
  if (bmi === null || bmi === undefined) return '';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  if (bmi < 35) return 'Obese Class I';
  if (bmi < 40) return 'Obese Class II';
  return 'Obese Class III (Morbid)';
}

/** Calculate age from date of birth string. */
function calculateAge(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

/** Clinical Frailty Scale score label. */
function cfsScoreLabel(score) {
  switch (score) {
    case 1: return 'CFS 1 - Very Fit';
    case 2: return 'CFS 2 - Fit';
    case 3: return 'CFS 3 - Managing Well';
    case 4: return 'CFS 4 - Living with Very Mild Frailty';
    case 5: return 'CFS 5 - Living with Mild Frailty';
    case 6: return 'CFS 6 - Living with Moderate Frailty';
    case 7: return 'CFS 7 - Living with Severe Frailty';
    case 8: return 'CFS 8 - Living with Very Severe Frailty';
    case 9: return 'CFS 9 - Terminally Ill';
    default: return 'Clinical Frailty Scale score not recorded';
  }
}

/** Short label: "CFS 5" or "Incomplete". */
function cfsShortLabel(score) {
  return score === null ? 'Incomplete' : `CFS ${score}`;
}

/** CFS score CSS class hint for the badge. */
function cfsScoreClass(score) {
  return score === null ? '' : `cfs-${score}`;
}

/** Count dependent ADLs (returns count of fields marked 'dependent'). */
function countDependentADLs(data) {
  const fields = [
    data.bathingADL,
    data.dressingADL,
    data.toiletingADL,
    data.transferringADL,
    data.feedingADL
  ];
  return fields.filter((f) => f === 'dependent').length;
}

/** Count ADLs needing assistance (count of 'needs-assistance' or 'dependent'). */
function countADLsNeedingHelp(data) {
  const fields = [
    data.bathingADL,
    data.dressingADL,
    data.toiletingADL,
    data.transferringADL,
    data.feedingADL
  ];
  return fields.filter((f) => f === 'needs-assistance' || f === 'dependent').length;
}

/** Count IADLs needing help. */
function countIADLsNeedingHelp(data) {
  const fields = [
    data.cookingIADL,
    data.cleaningIADL,
    data.shoppingIADL,
    data.financesIADL,
    data.medicationManagementIADL
  ];
  return fields.filter((f) => f === 'needs-assistance' || f === 'dependent').length;
}

export { calculateBMI, bmiCategory, calculateAge, cfsScoreLabel, cfsShortLabel, cfsScoreClass, countDependentADLs, countADLsNeedingHelp, countIADLsNeedingHelp };
