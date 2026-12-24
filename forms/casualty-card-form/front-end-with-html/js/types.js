// Casualty Card Form — data model + helpers.
//
// Mirrors the SvelteKit form's `src/lib/engine/types.ts` and store defaults.
// Attaches public symbols to `window.CasualtyCardForm`.

/** Returns a fresh empty CasualtyCardData object. */
function emptyCasualtyCard() {
  return {
    demographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      sex: '',
      nhsNumber: '',
      address: '',
      postcode: '',
      phone: '',
      email: '',
      ethnicity: '',
      preferredLanguage: '',
      interpreterRequired: ''
    },
    nextOfKinGP: {
      nextOfKin: {
        name: '',
        relationship: '',
        phone: '',
        notified: ''
      },
      gp: {
        name: '',
        practiceName: '',
        practiceAddress: '',
        practicePhone: ''
      }
    },
    arrivalTriage: {
      attendanceDate: '',
      arrivalTime: '',
      attendanceCategory: '',
      arrivalMode: '',
      referralSource: '',
      ambulanceIncidentNumber: '',
      triageTime: '',
      triageNurse: '',
      mtsFlowchart: '',
      mtsCategory: '',
      mtsDiscriminator: ''
    },
    presentingComplaint: {
      chiefComplaint: '',
      historyOfPresentingComplaint: '',
      onset: '',
      duration: '',
      character: '',
      severity: '',
      location: '',
      radiation: '',
      aggravatingFactors: '',
      relievingFactors: '',
      associatedSymptoms: '',
      previousEpisodes: '',
      treatmentPriorToArrival: ''
    },
    painAssessment: {
      painPresent: '',
      painScore: null,
      painLocation: '',
      painCharacter: '',
      painOnset: '',
      painSeverityCategory: ''
    },
    medicalHistory: {
      pastMedicalHistory: '',
      pastSurgicalHistory: '',
      medications: [],
      allergies: [],
      tetanusStatus: '',
      smokingStatus: '',
      alcoholConsumption: '',
      recreationalDrugUse: '',
      lastOralIntake: ''
    },
    vitalSigns: {
      heartRate: null,
      systolicBP: null,
      diastolicBP: null,
      respiratoryRate: null,
      oxygenSaturation: null,
      supplementalOxygen: '',
      oxygenFlowRate: null,
      temperature: null,
      bloodGlucose: null,
      consciousnessLevel: '',
      pupilLeftSize: null,
      pupilLeftReactive: '',
      pupilRightSize: null,
      pupilRightReactive: '',
      capillaryRefillTime: null,
      weight: null
    },
    primarySurvey: {
      airway: {
        status: '',
        adjuncts: '',
        cSpineImmobilised: ''
      },
      breathing: {
        effort: '',
        chestMovement: '',
        breathSounds: '',
        tracheaPosition: ''
      },
      circulation: {
        pulseCharacter: '',
        skinColour: '',
        skinTemperature: '',
        capillaryRefill: '',
        haemorrhage: '',
        ivAccess: ''
      },
      disability: {
        gcsEye: null,
        gcsVerbal: null,
        gcsMotor: null,
        gcsTotal: null,
        pupils: '',
        bloodGlucose: '',
        limbMovements: ''
      },
      exposure: {
        skinExamination: '',
        injuriesIdentified: '',
        logRollFindings: ''
      }
    },
    clinicalExamination: {
      generalAppearance: '',
      headAndFace: '',
      neck: '',
      chestCardiovascular: '',
      chestRespiratory: '',
      abdomen: '',
      pelvis: '',
      musculoskeletalLimbs: '',
      neurological: '',
      skin: '',
      mentalState: '',
      bodyDiagramNotes: ''
    },
    investigations: {
      bloodTests: [],
      urinalysis: '',
      pregnancyTest: '',
      imaging: [],
      ecgPerformed: '',
      ecgFindings: '',
      otherInvestigations: ''
    },
    treatment: {
      medicationsAdministered: [],
      fluidTherapy: [],
      procedures: [],
      oxygenTherapyDevice: '',
      oxygenTherapyFlowRate: '',
      tetanusProphylaxis: ''
    },
    assessmentPlan: {
      workingDiagnosis: '',
      differentialDiagnoses: '',
      clinicalImpression: '',
      riskStratification: ''
    },
    disposition: {
      disposition: '',
      admittingSpecialty: '',
      admittingConsultant: '',
      ward: '',
      levelOfCare: '',
      dischargeDiagnosis: '',
      dischargeMedications: '',
      dischargeInstructions: '',
      followUp: '',
      returnPrecautions: '',
      receivingHospital: '',
      reasonForTransfer: '',
      modeOfTransfer: '',
      dischargeTime: '',
      totalTimeInDepartment: ''
    },
    safeguardingConsent: {
      safeguardingConcern: '',
      safeguardingType: '',
      referralMade: '',
      mentalCapacityAssessment: '',
      mentalHealthActStatus: '',
      consentForTreatment: '',
      completedByName: '',
      completedByRole: '',
      completedByGmcNumber: '',
      seniorReviewingClinician: ''
    }
  };
}

/** Sum of GCS components, or null if any component missing. */
function calculateGCSTotal(eye, verbal, motor) {
  if (eye == null || verbal == null || motor == null) return null;
  const total = Number(eye) + Number(verbal) + Number(motor);
  if (!Number.isFinite(total)) return null;
  return total;
}

function news2ResponseLabel(response) {
  switch (response) {
    case 'low': return 'Low — routine monitoring';
    case 'low-medium': return 'Low-Medium — urgent ward review';
    case 'medium': return 'Medium — urgent review';
    case 'high': return 'High — emergency assessment';
    default: return 'Incomplete';
  }
}

/** Total for display. While items are unanswered it is a lower bound, not a result. */
function totalLabel(total, complete) {
  if (total === null || total === undefined) return '—';
  return complete ? String(total) : `At least ${total}`;
}

/** Band for display, marked provisional while items are unanswered. */
function gradedBandLabel(band, complete) {
  const label = news2ResponseLabel(band);
  if (band === '' || complete) return label;
  return band === 'high'
    ? `${label} (provisional)`
    : `At least ${label.charAt(0).toLowerCase()}${label.slice(1)} (provisional)`;
}

function news2ResponseClass(response) {
  return response ? `response-${response}` : '';
}

export { emptyCasualtyCard, calculateGCSTotal, totalLabel, gradedBandLabel, news2ResponseLabel, news2ResponseClass };
