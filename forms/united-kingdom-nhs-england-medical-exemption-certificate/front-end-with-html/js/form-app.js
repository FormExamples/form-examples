import { emptyApplication } from './factory.js';
import { evaluateFp92a } from './fp92a-validator.js';
import { STEP_TITLES } from './types.js';
import { ageInYears, conditionLabel, nextAction, outcomeLabel } from './utils.js';

/**
 * FP92A — single-page step-by-step wizard controller.
 *
 * Shows which steps are answered, persists data to localStorage, and renders
 * the eligibility summary in the final step.
 */

  
  const STORAGE_KEY = "united-kingdom-nhs-england-medical-exemption-certificate.application.v1";
  

  const form = document.getElementById("application-form");
  const steps = Array.from(document.querySelectorAll(".step"));
  const progressText = document.getElementById("progress-text");
  const progressBar = document.getElementById("progress");
  const stepList = document.getElementById("step-list");
  const submitBtn = document.getElementById("submit-btn");
  const resetBtn = document.getElementById("reset-btn");
  const summary = document.getElementById("summary");
  const ageInput = form.querySelector('[name="ageDisplay"]');
  const ageAdvice = document.getElementById("age-advice");
  const pregnancyAdvice = document.getElementById("pregnancy-advice");

  const EMPTY_SUMMARY = summary.innerHTML;
  let isSummaryShown = false;
  let data = load();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? restoreNames(JSON.parse(raw)) : {};
    } catch { return {}; }
  }

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(collect())); } catch {}
  }

  // Every step is on the page; the list links to each and shows which are answered.
  function renderStepList() {
    stepList.replaceChildren(...steps.map((step, i) => {
      const li = document.createElement("li");
      li.className = "step-list-item";
      const link = document.createElement("a");
      link.href = "#" + step.id;
      link.textContent = STEP_TITLES[i];
      li.appendChild(link);
      return li;
    }));
  }

  const controlsIn = (step) => [...step.querySelectorAll("input, select, textarea")];
  const isAnswered = (el) => (el.type === "checkbox" || el.type === "radio" ? el.checked : el.value.trim() !== "");

  /** A step is answered when it has an answer and no required question without one. */
  function isStepAnswered(step) {
    const controls = controlsIn(step);
    return controls.some(isAnswered) && controls.every((el) => !el.required || isAnswered(el));
  }

  function updateProgress() {
    const questions = steps.filter((step) => controlsIn(step).length > 0);
    const answered = questions.filter(isStepAnswered).length;
    const here = document.activeElement?.closest(".step");
    steps.forEach((step, i) => {
      const li = stepList.children[i];
      li.dataset.status = step === here ? "in-progress" : isStepAnswered(step) ? "finished" : "waiting";
      if (step === here) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
    progressBar.value = Math.round((answered / questions.length) * 100);
    progressText.textContent = `${answered} of ${questions.length} steps answered`;
  }

  function collect() {
    const fd = new FormData(form);
    const obj = {};
    for (const [k, v] of fd.entries()) {
      if (k === "condition") continue;
      obj[k] = v;
    }
    obj.conditions = Array.from(form.querySelectorAll('input[name="condition"]:checked'))
      .map((el) => el.value);
    return obj;
  }

  function buildApplicationData(raw) {
    const { ageDisplay: _shownOnly, ...answers } = raw;
    return { ...emptyApplication(), ...answers };
  }

  function renderSummary() {
    const app = buildApplicationData(collect());
    const result = evaluateFp92a(app);
    const conditions = result.eligibleConditions
      .map((c) => conditionLabel(c))
      .join(", ") || "(none)";
    const rulesHtml = result.firedRules.map((r) =>
      `<li><strong>[${r.priority}]</strong> ${r.id}: ${r.message}</li>`).join("");
    const flagsHtml = result.additionalFlags.map((f) =>
      `<li><strong>[${f.priority}]</strong> ${f.id}: ${f.message}</li>`).join("");
    summary.innerHTML = `
      <h3>Eligibility outcome</h3>
      <p><span class="outcome ${result.outcome || "requires-clarification"}">${outcomeLabel(result.outcome)}</span>
         ${nextAction(result.outcome, result.redirectTo)}.</p>
      <p><strong>Eligible conditions declared:</strong> ${conditions}</p>
      <p><strong>Valid from:</strong> ${result.validFrom || "—"}
         &nbsp; <strong>Valid until:</strong> ${result.validUntil || "—"}</p>
      <h3>Fired rules</h3>
      ${rulesHtml ? `<ul>${rulesHtml}</ul>` : "<p>(none)</p>"}
      <h3>Advisory flags</h3>
      ${flagsHtml ? `<ul>${flagsHtml}</ul>` : "<p>(none)</p>"}
      <p class="muted">NHSBSA accepts only the original paper FP92A, signed in ink and posted to Bridge House.</p>
    `;
  }

  function updateAgeDisplay() {
    const dob = form.querySelector('[name="patientBirthDate"]').value;
    const age = ageInYears(dob);
    if (ageInput) ageInput.value = age == null ? "" : `${age} years`;
    if (!ageAdvice) return;
    ageAdvice.innerHTML = "";
    if (age == null) return;
    if (age >= 60) ageAdvice.textContent = "Patient is 60+ — entitled to free prescriptions on age grounds. FP92A not required.";
    else if (age < 16) ageAdvice.textContent = "Patient is under 16 — entitled on age grounds.";
    else if (age >= 16 && age <= 18) ageAdvice.textContent = "Patient is 16-18 — entitled on age grounds if in full-time education.";
  }

  function updatePregnancyAdvice() {
    if (!pregnancyAdvice) return;
    const v = form.querySelector('[name="pregnancyStatus"]').value;
    pregnancyAdvice.innerHTML = "";
    if (v === "pregnant" || v === "post-partum-within-12-months") {
      pregnancyAdvice.textContent = "Direct the applicant to FW8 (maternity exemption) — that route is faster.";
    }
  }

  function rehydrate() {
    for (const [k, v] of Object.entries(data)) {
      if (k === "conditions" && Array.isArray(v)) {
        v.forEach((code) => {
          const cb = form.querySelector(`input[name="condition"][value="${code}"]`);
          if (cb) cb.checked = true;
        });
        continue;
      }
      const el = form.elements.namedItem(k);
      if (el && "value" in el) el.value = v;
    }
    updateAgeDisplay();
    updatePregnancyAdvice();
  }

  submitBtn.addEventListener("click", () => { persist(); renderSummary(); isSummaryShown = true; });
  resetBtn.addEventListener("click", () => {
    if (!confirm("Discard all answers?")) return;
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    form.reset();
    data = {};
    summary.innerHTML = EMPTY_SUMMARY;
    isSummaryShown = false;
    updateAgeDisplay();
    updatePregnancyAdvice();
    updateProgress();
  });
  form.addEventListener("input", () => {
    persist();
    updateAgeDisplay();
    updatePregnancyAdvice();
    updateProgress();
    if (isSummaryShown) renderSummary();
  });
  form.addEventListener("focusin", updateProgress);

  renderStepList();
  rehydrate();
  updateProgress();

// Browser name migration (bin/given-family-names).
function restoreNames(value) {
  if (!value || typeof value !== 'object') return value;
  const record = value;
  for (const [old, current] of [
    ['forenames', 'givenName'],
    ['patientForenames', 'patientGivenName'],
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
