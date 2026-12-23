// Flagged-issue detection (red flags). Independent of the Centor total (which
// the grader produces), this module raises clinician-facing safety and
// management flags per spec §5:
//
//   - Airway / quinsy red flag (high)   — any airway / peritonsillar input == 'yes'
//   - Antibiotic consideration (high)   — mcIsaacScore >= 4
//   - Testing consideration (medium)    — mcIsaacScore is 2 or 3
//   - Age out of scope (medium)         — age under 3 years
//   - Antimicrobial stewardship (low)   — a complete mcIsaacScore <= 1
//   - Incomplete assessment (low)       — any criterion input or age missing
//
// Rows here mirror the
// `centor_score_for_streptococcal_pharyngitis_grade_flag` SQL table
// (flag_id, category, priority, description, suggested_action).

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').FlaggedIssue} FlaggedIssue
 */

/**
 * @param {AssessmentData} data
 * @param {number | null} mcIsaacScore  - modified McIsaac score (-1..5), or null while withheld
 * @returns {FlaggedIssue[]}
 */
function detectFlaggedIssues(data, mcIsaacScore) {
  /** @type {FlaggedIssue[]} */
  const flags = [];

  const rf = data.redFlags;
  const redFlagInputs = [
    ['stridorOrBreathingDifficulty', 'stridor or difficulty breathing'],
    ['droolingOrCannotSwallow', 'drooling or unable to swallow saliva'],
    ['trismus', 'trismus'],
    ['muffledVoice', 'muffled ("hot-potato") voice'],
    ['unilateralNeckSwelling', 'unilateral neck swelling']
  ];
  const presentRedFlags = redFlagInputs
    .filter(([field]) => rf[field] === 'yes')
    .map(([, label]) => label);

  // ─── Airway / quinsy red flag (HIGH) ────────────────────────
  if (presentRedFlags.length > 0) {
    flags.push({
      id: 'F-AIRWAY-QUINSY-001',
      category: 'airway-red-flag',
      priority: 'high',
      description: `Airway / peritonsillar (quinsy) warning feature(s): ${presentRedFlags.join(', ')} — possible peritonsillar abscess or airway compromise`,
      suggestedAction:
        'Arrange urgent same-day assessment irrespective of the Centor/McIsaac score; do not rely on the score to defer review.'
    });
  }

  // ─── Age out of scope (MEDIUM) ──────────────────────────────
  if (data.identification.ageYears !== null && data.identification.ageYears < 3) {
    flags.push({
      id: 'F-AGE-OUT-OF-SCOPE-001',
      category: 'out-of-scope',
      priority: 'medium',
      description:
        'Patient is under 3 years — the McIsaac score is defined from 3 years, so no score is given',
      suggestedAction: 'Assess clinically, following local guidance for young children.'
    });
  }

  const missing = [];
  if (data.exudate.tonsillarExudate === '') missing.push('tonsillar exudate');
  if (data.nodes.tenderAnteriorCervicalNodes === '') missing.push('tender anterior cervical nodes');
  if (data.fever.feverOver38 === '' && data.fever.measuredTemperatureCelsius === null) missing.push('fever (history or measured temperature)');
  if (data.cough.absenceOfCough === '') missing.push('absence of cough');
  if (data.identification.ageYears === null) missing.push('patient age');
  // A null score is withheld: no score-based advice can be given yet.
  const basis = missing.length > 0 ? `at least ${mcIsaacScore}` : `${mcIsaacScore}`;

  // ─── Antibiotic consideration (HIGH) ────────────────────────
  if (mcIsaacScore !== null && mcIsaacScore >= 4) {
    flags.push({
      id: 'F-ANTIBIOTIC-CONSIDERATION-001',
      category: 'antibiotic-consideration',
      priority: 'high',
      description: `High modified McIsaac score (${basis}) — high probability of streptococcal infection`,
      suggestedAction:
        'Consider a rapid antigen detection test (RADT) or throat swab, or empirical antibiotics under antimicrobial-stewardship principles (e.g. phenoxymethylpenicillin per local policy), with safety-netting.'
    });
  }

  // ─── Testing consideration (MEDIUM) ─────────────────────────
  if (mcIsaacScore === 2 || mcIsaacScore === 3) {
    flags.push({
      id: 'F-TESTING-CONSIDERATION-001',
      category: 'testing-consideration',
      priority: 'medium',
      description: `Moderate modified McIsaac score (${basis}) — intermediate probability of streptococcal infection`,
      suggestedAction:
        'Consider a rapid antigen detection test (RADT) or throat swab; treat with antibiotics only if positive or clinically indicated.'
    });
  }

  // ─── Antimicrobial stewardship (LOW) ────────────────────────
  // Only for a full score, so a blank answer never leads to "no antibiotic".
  if (mcIsaacScore !== null && mcIsaacScore <= 1) {
    flags.push({
      id: 'F-ANTIMICROBIAL-STEWARDSHIP-001',
      category: 'antimicrobial-stewardship',
      priority: 'low',
      description: `Low modified McIsaac score (${basis}) — low probability of streptococcal infection`,
      suggestedAction:
        'Avoid a throat swab and antibiotics; give self-care and safety-netting advice, as most sore throats are viral and self-limiting.'
    });
  }

  // ─── Incomplete assessment (LOW) ────────────────────────────
  if (missing.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-ASSESSMENT-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing input(s): ${missing.join(', ')} — the score may be inaccurate`,
      suggestedAction:
        'Complete the outstanding criterion input(s) and the patient age, then re-score.'
    });
  }

  // Sort: high > medium > low.
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectFlaggedIssues };
