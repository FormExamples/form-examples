// modified Japanese Orthopedic Association (mJOA) scoring. See
// ../spec/index.md §3. Total 0-17; higher = less dysfunction.

const MJOA_FIELDS = [
  'motorArms', 'motorLegs', 'sensationArms', 'sensationLegs',
  'sensationTrunk', 'bladderFunction'
];

/** The highest (no deficit) score of each subscale. */
const MJOA_MAX = {
  motorArms: 4,
  motorLegs: 4,
  sensationArms: 2,
  sensationLegs: 2,
  sensationTrunk: 2,
  bladderFunction: 3
};

const BAND_LABEL = {
  mild: 'Mild myelopathy',
  moderate: 'Moderate myelopathy',
  severe: 'Severe myelopathy'
};

function bandForTotal(total) {
  if (total >= 15) return 'mild';
  if (total >= 12) return 'moderate';
  return 'severe';
}

/**
 * Unlike the NDI, a high total is good. With a subscale unanswered there is no
 * total. The best total still possible decides whether a band can be shown: if
 * even that is moderate or worse, the band is given as the least severe possible
 * (provisional).
 * @param {Record<string, number|null>} data - MjoaResponse
 */
function computeMjoa(data) {
  let total = 0;
  let bestPossible = 0;
  let unanswered = 0;
  for (const field of MJOA_FIELDS) {
    const value = data[field];
    if (value === null || value === undefined) {
      unanswered++;
      bestPossible += MJOA_MAX[field];
    } else {
      total += value;
      bestPossible += value;
    }
  }

  const band = bandForTotal(bestPossible);
  if (unanswered === 0) return { totalScore: total, band, provisional: false };
  const provisional = band !== 'mild';
  return { totalScore: null, band: provisional ? band : '', provisional };
}

/** Display text for an mJOA result's band. */
function mjoaBandLabel(mjoa) {
  if (!mjoa.band) return 'Incomplete';
  return (mjoa.provisional ? 'At least: ' : '') + BAND_LABEL[mjoa.band];
}

export { computeMjoa, mjoaBandLabel, MJOA_FIELDS };
