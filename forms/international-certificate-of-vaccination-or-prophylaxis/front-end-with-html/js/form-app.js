import { emptyCertificate } from './types.js';
import { validateCertificate } from './validator.js';

const STATUS_LABELS = { valid: 'Valid', invalid: 'Invalid', incomplete: 'Incomplete' };

(() => {
  'use strict';

  const STORAGE_KEY = 'international-certificate-of-vaccination-or-prophylaxis.front-end-with-html.v1';

  const state = loadState();
  const wizard = document.getElementById('wizard');
  const steps = [...wizard.querySelectorAll('.step')];
  const progressBar = document.getElementById('progress');
  const progressText = document.getElementById('progress-text');
  const stepList = document.getElementById('step-list');
  const firedRulesList = document.getElementById('firedRules');
  const preview = document.getElementById('preview');
  const generate = document.getElementById('generate');

  const STEP_TITLES = [
    'Centre & clinician',
    'Vaccinee identity',
    'Signature & consent',
    'Travel context',
    'Disease & vaccine',
    'Administration',
    'Validity & stamp',
    'Summary & sign-off',
  ];

  // Every step is on the page; the list links to each and shows which are answered.
  function renderStepList() {
    stepList.replaceChildren(...steps.map((step, i) => {
      const li = document.createElement('li');
      li.className = 'step-list-item';
      const link = document.createElement('a');
      link.href = '#' + step.id;
      link.textContent = STEP_TITLES[i];
      li.appendChild(link);
      return li;
    }));
  }

  const controlsIn = (step) => [...step.querySelectorAll('input, select, textarea')];
  const isAnswered = (el) => (el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value.trim() !== '');

  /** A step is answered when it has an answer and no required question without one. */
  function isStepAnswered(step) {
    const controls = controlsIn(step);
    return controls.some(isAnswered) && controls.every((el) => !el.required || isAnswered(el));
  }

  function updateProgress() {
    const questions = steps.filter((step) => controlsIn(step).length > 0);
    const answered = questions.filter(isStepAnswered).length;
    const here = document.activeElement?.closest('.step');
    steps.forEach((step, i) => {
      const li = stepList.children[i];
      li.dataset.status = step === here ? 'in-progress' : isStepAnswered(step) ? 'finished' : 'waiting';
      if (step === here) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
    progressBar.value = Math.round((answered / questions.length) * 100);
    progressText.textContent = `${answered} of ${questions.length} steps answered`;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? restoreNames(JSON.parse(raw)) : {};
      return { data: {}, ...parsed };
    } catch (_) {
      return { data: {} };
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // Hydrate inputs from state.
  for (const [name, value] of Object.entries(state.data)) {
    const el = wizard.elements.namedItem(name);
    if (!el) continue;
    if (el.type === 'file') {
      // A browser never refills a file input, so the picture must be chosen
      // again: an old file name must not count as a signature or a stamp.
      state.data[name] = '';
    } else if (el.type === 'checkbox') {
      el.checked = value === 'yes' || value === true;
    } else {
      el.value = value ?? '';
    }
  }

  wizard.addEventListener('input', (event) => {
    const el = event.target;
    if (!el.name) return;
    state.data[el.name] = fieldValue(el);
    saveState();
    updateProgress();
    renderSummary();
  });
  wizard.addEventListener('focusin', updateProgress);

  function fieldValue(el) {
    if (el.type === 'checkbox') return el.checked ? 'yes' : '';
    if (el.type === 'file') return el.files[0] ? el.files[0].name : '';
    if (el.type === 'number') return el.value === '' ? null : Number(el.value);
    return el.value;
  }

  generate.addEventListener('click', () => {
    renderSummary();
    preview.hidden = false;
    window.print();
  });

  function renderSummary() {
    const data = { ...emptyCertificate(), ...state.data };
    const report = validateCertificate(data);
    const { firedRules } = report;
    firedRulesList.innerHTML = '';
    for (const r of firedRules) {
      const li = document.createElement('li');
      li.className = r.severity;
      li.textContent = `[${r.code}] ${r.message}`;
      firedRulesList.appendChild(li);
    }
    if (firedRules.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'All checks passed. Certificate is valid.';
      firedRulesList.appendChild(li);
    }

    const d = data;
    preview.innerHTML = `
      <h2>International Certificate of Vaccination or Prophylaxis</h2>
      <p><strong>Validation status:</strong> ${STATUS_LABELS[report.validityStatus]}</p>
      <p><strong>Vaccinee:</strong> ${escape(d.patientGivenName)} ${escape(d.patientFamilyName)}
         (DOB ${escape(d.patientBirthDate)}, ${escape(d.patientSex)},
         nationality ${escape(d.patientNationalityAlpha3)})</p>
      <p><strong>Centre:</strong> ${escape(d.centreName)}
         (${escape(d.centreCountryAlpha3)})
         — WHO ref: ${escape(d.whoDesignationReference)}</p>
      <p><strong>Supervising clinician:</strong> ${escape(d.clinicianName)} (${escape(d.clinicianProfessionalStatus)},
         ${escape(d.clinicianRegistrationBody)} ${escape(d.clinicianRegistrationNumber)})</p>
      <h3>Vaccination entry</h3>
      <p><strong>Disease:</strong> ${escape(d.entryDisease)}</p>
      <p><strong>Vaccine:</strong> ${escape(d.entryVaccineName)} —
         manufacturer ${escape(d.entryManufacturer)}, batch ${escape(d.entryBatchNumber)}</p>
      <p><strong>Date of vaccination:</strong> ${escape(d.entryVaccinationDate)}</p>
      <p><strong>Validity:</strong> ${escape(report.validFrom || 'not recorded')} →
         ${escape(report.validUntil || 'not recorded')}</p>
      <p><strong>Clinician signature:</strong> ${d.entryClinicianSignature ? 'recorded' : 'MISSING'}</p>
      ${d.medicalWaiver === 'yes' ? `<p><strong>Medical waiver:</strong> ${escape(d.medicalWaiverReason)}</p>` : ''}
      <p><strong>Electronic signature:</strong> ${escape(d.electronicSignature)}</p>
    `;
  }

  function escape(value) {
    return (value ?? '').toString().replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[c]);
  }

  renderStepList();
  updateProgress();
  renderSummary();
})();

// Browser name migration (bin/given-family-names).
function restoreNames(value) {
  if (!value || typeof value !== 'object') return value;
  const record = value;
  for (const [old, current] of [
    ['givenNames', 'givenName'],
    ['patientGivenNames', 'patientGivenName'],
    ['patientSurname', 'patientFamilyName'],
    ['surname', 'familyName']
  ]) {
    if (!Object.hasOwn(record, old)) continue;
    if (!Object.hasOwn(record, current)) record[current] = record[old];
    delete record[old];
  }
  for (const child of Object.values(record)) restoreNames(child);
  return value;
}
