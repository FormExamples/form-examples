/** Organ-system label for display. */
export function systemLabel(system) {
  switch (system) {
    case 'respiration':
      return 'Respiration';
    case 'coagulation':
      return 'Coagulation';
    case 'liver':
      return 'Liver';
    case 'cardiovascular':
      return 'Cardiovascular';
    case 'cns':
      return 'Central nervous system';
    case 'renal':
      return 'Renal';
    default:
      return String(system);
  }
}

/** Mortality-risk band name; "Incomplete" when withheld. */
export function mortalityBandLabel(band) {
  switch (band) {
    case 'low':
      return 'Low';
    case 'moderate':
      return 'Moderate';
    case 'high':
      return 'High';
    case 'veryHigh':
      return 'Very high';
    case 'extreme':
      return 'Extreme';
    default:
      return 'Incomplete';
  }
}

/** The mortality-risk band; a minimum while inputs are missing. */
export function bandText(r) {
  const label = mortalityBandLabel(r.mortalityBand);
  return r.mortalityBand === '' || r.complete ? label : `At least ${label.toLowerCase()}`;
}

/** The total; a minimum while inputs are missing. */
export function totalText(r) {
  if (r.totalSofa === null) return 'Incomplete';
  return `${r.complete ? '' : 'at least '}${r.totalSofa} of 24`;
}

/** The change from the baseline, saying which baseline was used. */
export function deltaText(r, baseline) {
  if (r.deltaSofa === null) return 'Incomplete';
  const change = `${r.complete ? '' : 'at least '}${r.deltaSofa > 0 ? '+' : ''}${r.deltaSofa}`;
  return r.baselineAssumed
    ? `${change} versus an assumed baseline of 0 (none recorded)`
    : `${change} versus baseline ${baseline}`;
}

/** The Sepsis-3 finding. */
export function sepsisText(r) {
  if (r.sepsis3 === null) {
    return 'Incomplete: the Sepsis-3 criterion (suspected infection with delta-SOFA of 2 or more) cannot be judged yet. Do not read this as "not met".';
  }
  if (!r.sepsis3) {
    return 'The Sepsis-3 criterion (suspected infection with delta-SOFA of 2 or more) is not met. Re-score if the patient deteriorates.';
  }
  return `Infection is suspected and delta-SOFA is 2 or more: this meets the Sepsis-3 criterion.${
    r.baselineAssumed
      ? ' No baseline was recorded, so it is assumed to be 0, as Sepsis-3 allows when no earlier organ dysfunction is known.'
      : ''
  } Commence the sepsis six and escalate to critical care per local policy.`;
}

/** Names what is missing, or '' when nothing is. */
export function completenessNote(r) {
  return r.missingItems.length === 0
    ? ''
    : `Not recorded: ${r.missingItems.join(', ')}. The true score may be higher.`;
}
