// Plain-JavaScript / JSDoc type definitions for the Perioperative Optimization
// form.
//
// Builds the canonical empty `PerioperativeOptimization` shape so newly-added
// fields default correctly when older saved state is rehydrated from
// localStorage. Property names are camelCase; the section names mirror the 16
// wizard steps in ../../index.md.
//
// Convention: unanswered text and enum fields are ''; unanswered numeric, date,
// and time fields are null; yes/no fields are the strings 'yes' / 'no' / '' so
// they round-trip to the SQL CHECK constraints without translation.

/** Build a fresh, fully-blank perioperative optimization assessment. */
function emptyAssessment() {
  return {
    // Step 1 — assessment context
    assessment: {
      clinicianName: '',
      role: '',
      registrationBody: '',
      registrationNumber: '',
      assessmentDate: '',
      assessmentTime: '',
      siteName: '',
      serviceName: '',
      pathwayStage: '',
      assessmentMode: '',
      referralSource: ''
    },
    // Step 2 — patient and procedural demographics
    patient: {
      givenName: '',
      familyName: '',
      birthDate: '',
      sex: '',
      nhsNumber: '',
      phone: '',
      email: ''
    },
    procedure: {
      plannedProcedure: '',
      surgicalSpecialty: '',
      consultantSurgeon: '',
      plannedSurgeryDate: '',
      urgency: '',
      surgicalSeverity: '',
      laterality: '',
      anticipatedBloodLossMl: null,
      anticipatedLengthOfStayDays: null,
      interpreterRequired: '',
      interpreterLanguage: ''
    },
    // Step 3 — medical and surgical history
    history: {
      conditionCardiac: '',
      conditionRespiratory: '',
      conditionRenal: '',
      conditionHepatic: '',
      conditionStroke: '',
      conditionCancer: '',
      conditionRheumatological: '',
      conditionThyroid: '',
      conditionOther: '',
      previousSurgery: '',
      previousSurgeryDetail: '',
      previousAnaestheticComplication: '',
      previousAnaestheticComplicationDetail: '',
      postoperativeNauseaHistory: '',
      difficultAirwayHistory: '',
      malignantHyperthermiaHistory: '',
      venousThromboembolismHistory: '',
      familyHistory: '',
      pregnancyStatus: ''
    },
    // Step 4 — medications
    medication: {
      takesPrescriptionMedicines: '',
      takesOverTheCounterMedicines: '',
      takesHerbalProducts: '',
      takesAnticoagulant: '',
      takesAntiplatelet: '',
      takesAceInhibitorOrArb: '',
      takesSglt2Inhibitor: '',
      takesGlp1Agonist: '',
      glp1Formulation: '',
      glp1HeldPerGuideline: '',
      glp1ExtendedClearFluidsConfirmed: '',
      glp1GiSymptoms: '',
      glp1GiSymptomsDetails: '',
      glp1GastricUltrasoundPerformed: '',
      glp1GastricUltrasoundFindings: '',
      takesCorticosteroid: '',
      takesImmunosuppressant: '',
      takesHormoneTherapy: '',
      medicationHoldPlanAgreed: '',
      medicationHoldPlanAgreedBy: '',
      medicationAdherence: '',
      medicationNotes: ''
    },
    // Step 5 — allergies and intolerances
    allergy: {
      hasDrugAllergy: '',
      drugAllergyDetail: '',
      hasFoodAllergy: '',
      foodAllergyDetail: '',
      hasLatexAllergy: '',
      hasAdhesiveAllergy: '',
      hasContrastAllergy: '',
      allergySeverity: '',
      adrenalineAutoInjector: '',
      allergyNotes: ''
    },
    // Step 6 — anaemia and iron studies
    anaemia: {
      bloodsSampleDate: '',
      haemoglobinGPerL: null,
      meanCellVolumeFl: null,
      ferritinUgPerL: null,
      transferrinSaturationPercent: null,
      vitaminB12NgPerL: null,
      folateUgPerL: null,
      cReactiveProteinMgPerL: null,
      creatinineUmolPerL: null,
      egfrMlPerMin: null,
      anaemiaKnownCause: '',
      anaemiaTreatmentStarted: '',
      anaemiaTreatmentRoute: '',
      anaemiaTreatmentStartDate: '',
      previousTransfusion: '',
      groupAndSaveDone: '',
      anaemiaNotes: ''
    },
    // Step 7 — glycaemic control
    glycaemic: {
      diabetesType: '',
      diabetesDurationYears: null,
      hba1cMmolPerMol: null,
      hba1cSampleDate: '',
      capillaryGlucoseMmolPerL: null,
      diabetesTreatment: '',
      insulinRegimen: '',
      hypoglycaemiaAwareness: '',
      diabetesTeamReview: '',
      diabetesTeamReviewDate: '',
      footCheckDone: '',
      glycaemicNotes: ''
    },
    // Step 8 — smoking and tobacco
    smoking: {
      smokingStatus: '',
      cigarettesPerDay: null,
      packYears: null,
      quitDate: '',
      smokingCessationOffered: '',
      smokingCessationAccepted: '',
      nicotineReplacement: '',
      vaping: '',
      smokingNotes: ''
    },
    // Step 9 — alcohol and other substances
    alcohol: {
      alcoholUnitsPerWeek: null,
      auditCFrequency: null,
      auditCTypicalQuantity: null,
      auditCBingeFrequency: null,
      alcoholDependenceFeatures: '',
      alcoholReductionPlanAgreed: '',
      alcoholServicesReferral: '',
      recreationalDrugUse: '',
      recreationalDrugDetail: '',
      alcoholNotes: ''
    },
    // Step 10 — nutritional screening
    nutrition: {
      heightAsCm: null,
      weightAsKg: null,
      usualWeightAsKg: null,
      weightLossIsIntentional: '',
      acutelyIll: '',
      noNutritionalIntakeOver5Days: '',
      appetite: '',
      oralNutritionalSupplements: '',
      immunonutrition: '',
      dietitianReferral: '',
      nutritionNotes: ''
    },
    // Step 11 — functional capacity and physical fitness
    fitness: {
      usualActivityLevel: '',
      climbsFlightOfStairs: '',
      metabolicEquivalents: null,
      dukeActivityStatusIndex: null,
      sixMinuteWalkMetres: null,
      cpetAnaerobicThreshold: null,
      cpetPeakVo2: null,
      gripStrengthKg: null,
      prehabilitationOffered: '',
      prehabilitationEnrolled: '',
      prehabilitationSessionsPerWeek: null,
      prehabilitationStartDate: '',
      proteinSupplementationRecommended: '',
      fitnessNotes: ''
    },
    // Step 12 — frailty, cognition, and falls
    frailty: {
      clinicalFrailtyScale: null,
      friedWeakness: '',
      friedSlowness: '',
      friedLowPhysicalActivity: '',
      friedExhaustion: '',
      friedUnintentionalWeightLoss: '',
      riskAnalysisIndexScore: null,
      miniCogPerformed: '',
      miniCogScore: null,
      cognitiveScreenTool: '',
      cognitiveScreenScore: null,
      cognitiveImpairment: '',
      capacityConcern: '',
      fallsInLast12Months: null,
      mobilityAid: '',
      livingSituation: '',
      carePackage: '',
      frailtyNotes: ''
    },
    // Step 13 — cardiorespiratory optimization
    cardioresp: {
      systolicBp: null,
      diastolicBp: null,
      heartRate: null,
      heartRhythm: '',
      murmurPresent: '',
      exerciseTolerance: '',
      ejectionFractionPercent: null,
      echoDate: '',
      asthmaControl: '',
      copdControl: '',
      inhalerTechniqueChecked: '',
      rescueSteroids: '',
      spirometryFev1Percent: null,
      stopBangScore: null,
      sleepApnoeaDiagnosis: '',
      cpapUse: '',
      oxygenSaturationPercent: null,
      cardiorespiratoryNotes: ''
    },
    // Step 14 — psychological readiness and social support
    social: {
      anxietyLevel: '',
      depressionScreen: '',
      understandsProcedure: '',
      expectationsRealistic: '',
      sharedDecisionMakingDiscussed: '',
      hasCarer: '',
      transportHomeArranged: '',
      supportAfterDischarge: '',
      healthLiteracy: '',
      psychologicalSupportOffered: '',
      socialNotes: ''
    },
    // Step 15 — optimization plan by domain
    plan: {
      planAnaemia: '',
      referralAnaemia: '',
      planGlycaemicControl: '',
      referralGlycaemicControl: '',
      planSmoking: '',
      referralSmoking: '',
      planAlcohol: '',
      referralAlcohol: '',
      planNutrition: '',
      referralNutrition: '',
      planPhysicalFitness: '',
      referralPhysicalFitness: '',
      planMedication: '',
      referralMedication: '',
      planCardiorespiratory: '',
      referralCardiorespiratory: '',
      responsibleClinician: '',
      planAgreedWithPatient: '',
      planSharedWithPatient: '',
      nextReviewDate: '',
      planNotes: ''
    },
    // Step 16 — readiness summary and sign-off
    signoff: {
      overrideReadiness: '',
      overrideReason: '',
      gateDecision: '',
      additionalNotes: '',
      signedByName: ''
    }
  };
}

/** Display labels for the surgical readiness bands. */
const READINESS_LABELS = {
  'ready': 'Ready for surgery',
  'optimization-in-progress': 'Optimization in progress',
  'optimization-required': 'Optimization required',
  'defer-surgery': 'Defer surgery',
  '': 'Incomplete'
};

/** Display labels for the per-domain statuses. */
const STATUS_LABELS = {
  'optimized': 'Optimized',
  'in-progress': 'In progress',
  'action-required': 'Action required',
  'insufficient-time': 'Insufficient time',
  'not-applicable': 'Not applicable',
  '': 'Not assessed'
};

/** Display labels for the gate decision recorded at sign-off. */
const GATE_DECISION_LABELS = {
  'proceed': 'Proceed as listed',
  'proceed-with-prehabilitation': 'Proceed with prehabilitation',
  'defer-and-optimize': 'Defer and optimize',
  'accept-unoptimized-risk': 'Accept unoptimized risk',
  'mdt-review': 'Refer to MDT review',
  'cancel': 'Cancel'
};

/** Look up a label, falling back to the raw value. */
function labelFor(table, value) {
  return table[value] || value || '';
}

/** The band as shown, marked when a domain not yet assessed could make it worse. */
function readinessText(readiness, provisional) {
  return `${READINESS_LABELS[readiness]}${provisional ? ' (provisional)' : ''}`;
}

/** An instrument total as shown, for example "At least 5 / 12". */
function totalText(total, maximum, provisional) {
  if (total === null) return 'Incomplete';
  return `${provisional ? 'At least ' : ''}${total} / ${maximum}`;
}

export {
  emptyAssessment,
  labelFor,
  readinessText,
  totalText,
  READINESS_LABELS,
  STATUS_LABELS,
  GATE_DECISION_LABELS
};
