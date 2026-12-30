import { calculateGrade } from './grader.js';
import { bandClass, bandLabel, emptyAssessment, priorityLabel } from './types.js';

const STORAGE_KEY = 'clinical-opiate-withdrawal-scale.front-end-with-html.v1';
const STEPS = [
  {
    "number": 1,
    "title": "Assessment context",
    "shortTitle": "Context",
    "hint": "Clinician details, assessment date/time, and care setting.",
    "sectionKey": "context",
    "fields": [
      {
        "key": "clinicianName",
        "label": "Clinician name",
        "type": "text",
        "required": false,
        "placeholder": "e.g. Dr A. Khan",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "clinicianRole",
        "label": "Clinician role",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "doctor",
            "Doctor"
          ],
          [
            "nurse-practitioner",
            "Nurse practitioner"
          ],
          [
            "physician-associate",
            "Physician associate"
          ],
          [
            "other",
            "Other"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "assessedAt",
        "label": "Date and time",
        "type": "datetime-local",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "careSetting",
        "label": "Care setting",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "emergency-department",
            "Emergency department"
          ],
          [
            "acute-medical-unit",
            "Acute medical unit"
          ],
          [
            "detox-unit",
            "Addiction / MAT clinic"
          ],
          [
            "inpatient-ward",
            "Inpatient ward"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      }
    ]
  },
  {
    "number": 2,
    "title": "Patient identification",
    "shortTitle": "Patient",
    "hint": "Local patient identifier and relevant baseline demographics.",
    "sectionKey": "identification",
    "fields": [
      {
        "key": "patientIdentifier",
        "label": "Patient identifier",
        "type": "text",
        "required": false,
        "placeholder": "e.g. NHS-1001",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      }
    ]
  },
  {
    "number": 3,
    "title": "COWS 11-item assessment",
    "shortTitle": "COWS",
    "hint": "Rate each of the 11 observed opioid withdrawal signs.",
    "sectionKey": "cows",
    "fields": [
      {
        "key": "restingPulse",
        "label": "Resting pulse rate",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 <=80 bpm"
          ],
          [
            "1",
            "1 \u2014 81\u2013100 bpm"
          ],
          [
            "2",
            "2 \u2014 101\u2013120 bpm"
          ],
          [
            "4",
            "4 \u2014 >120 bpm"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "sweating",
        "label": "Sweating (past 30 min)",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 None"
          ],
          [
            "1",
            "1 \u2014 Chills/flushing"
          ],
          [
            "2",
            "2 \u2014 Flushed/moist"
          ],
          [
            "3",
            "3 \u2014 Beads on brow"
          ],
          [
            "4",
            "4 \u2014 Streaming sweat"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "restlessness",
        "label": "Restlessness",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 Able to sit still"
          ],
          [
            "1",
            "1 \u2014 Difficulty sitting still"
          ],
          [
            "3",
            "3 \u2014 Frequent shifting"
          ],
          [
            "5",
            "5 \u2014 Unable to sit still"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "pupilSize",
        "label": "Pupil size",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 Pinned or normal"
          ],
          [
            "1",
            "1 \u2014 Possibly larger"
          ],
          [
            "2",
            "2 \u2014 Moderately dilated"
          ],
          [
            "5",
            "5 \u2014 Maximal dilation"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "boneJointAches",
        "label": "Bone or joint aches",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 Not present"
          ],
          [
            "1",
            "1 \u2014 Mild diffuse"
          ],
          [
            "2",
            "2 \u2014 Severe diffuse"
          ],
          [
            "4",
            "4 \u2014 Rubbing joints/unable to sit"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "runnyNoseTearing",
        "label": "Runny nose or tearing",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 Not present"
          ],
          [
            "1",
            "1 \u2014 Nasal stuffiness/moist eyes"
          ],
          [
            "2",
            "2 \u2014 Running nose/tearing"
          ],
          [
            "4",
            "4 \u2014 Constantly running"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "giUpset",
        "label": "GI upset (past 30 min)",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 None"
          ],
          [
            "1",
            "1 \u2014 Stomach cramps"
          ],
          [
            "2",
            "2 \u2014 Nausea/loose stool"
          ],
          [
            "3",
            "3 \u2014 Vomiting or diarrhoea"
          ],
          [
            "5",
            "5 \u2014 Multiple vomiting/diarrhoea"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "tremor",
        "label": "Tremor (outstretched hands)",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 None"
          ],
          [
            "1",
            "1 \u2014 Felt, not observed"
          ],
          [
            "2",
            "2 \u2014 Slight tremor"
          ],
          [
            "4",
            "4 \u2014 Gross tremor/twitching"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "yawning",
        "label": "Yawning during observation",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 None"
          ],
          [
            "1",
            "1 \u2014 Once or twice"
          ],
          [
            "2",
            "2 \u2014 Three or more"
          ],
          [
            "4",
            "4 \u2014 Several times/minute"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "anxietyIrritability",
        "label": "Anxiety or irritability",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 None"
          ],
          [
            "1",
            "1 \u2014 Increasing irritability"
          ],
          [
            "2",
            "2 \u2014 Obviously irritable/anxious"
          ],
          [
            "4",
            "4 \u2014 Participation difficult"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "goosefleshSkin",
        "label": "Gooseflesh skin (piloerection)",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "0",
            "0 \u2014 Smooth skin"
          ],
          [
            "3",
            "3 \u2014 Piloerection felt/hairs standing"
          ],
          [
            "5",
            "5 \u2014 Prominent piloerection"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      }
    ]
  },
  {
    "number": 4,
    "title": "Clinical notes",
    "shortTitle": "Notes",
    "hint": "Additional clinical context, discussion, and management notes.",
    "sectionKey": "note",
    "fields": [
      {
        "key": "clinicalNotes",
        "label": "Clinical notes",
        "type": "textarea",
        "required": false,
        "placeholder": "Clinical summary and plan...",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      }
    ]
  }
];
const UI_REQUIRED = [["context", "clinicianName", "Clinician name"], ["context", "clinicianRole", "Clinician role"], ["context", "careSetting", "Care setting"], ["identification", "patientIdentifier", "Patient identifier"]];

const FLAT_STATE = false;

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function mergeIntoDefaults(parsed) {
  const fresh = emptyAssessment();
  if (FLAT_STATE) {
    if (parsed && typeof parsed === 'object') {
      for (const key of Object.keys(fresh)) {
        if (Object.hasOwn(parsed, key)) fresh[key] = parsed[key];
      }
    }
    return fresh;
  }
  for (const key of Object.keys(fresh)) {
    if (parsed && typeof parsed[key] === 'object' && parsed[key] !== null) {
      fresh[key] = { ...fresh[key], ...parsed[key] };
    }
  }
  return fresh;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyAssessment();
    return mergeIntoDefaults(JSON.parse(raw));
  } catch (e) {
    console.warn('Could not parse saved assessment; starting fresh.', e);
    return emptyAssessment();
  }
}

let hadDraftAtLoad = false;
try {
  hadDraftAtLoad = localStorage.getItem(STORAGE_KEY) !== null;
} catch (e) {}

let state = loadState();
let lastResult = null;

function clearReport() {
  if (!lastResult) return;
  lastResult = null;
  const el = document.getElementById('report');
  if (el) el.innerHTML = '<p class="empty-message">Submit the form to see the report.</p>';
}

function saveState(next) {
  clearReport();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (e) {
    console.warn('Could not save assessment to localStorage.', e);
  }
}

function clearState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
}

function updateProgress() {
  let total = 0;
  let answered = 0;
  for (const st of STEPS) {
    const sec = FLAT_STATE ? state : state[st.sectionKey] || {};
    for (const f of st.fields) {
      total += 1;
      const v = sec[f.key];
      if (f.type === 'checkbox') {
        if (v === true) answered += 1;
      } else if (v !== '' && v !== null && v !== undefined) {
        answered += 1;
      }
    }
  }
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
  const bar = document.getElementById('progress');
  const txt = document.getElementById('progress-text');
  if (bar) bar.value = pct;
  if (txt) txt.textContent = `${answered} of ${total} fields answered (${pct}%)`;
}

function renderField(secKey, f) {
  const id = `${secKey}-${f.key}`;
  const val = (FLAT_STATE ? state : state[secKey] || {})[f.key];
  const hintHtml = f.hint ? `<p class="hint">${esc(f.hint)}</p>` : '';
  if (f.type === 'radio') {
    const opts = f.options
      .map(
        ([ov, ol]) =>
          `<label class="radio-option"><input type="radio" class="radio-input" name="${esc(id)}" value="${esc(ov)}" data-section="${esc(secKey)}" data-field="${esc(f.key)}"${val === ov ? ' checked' : ''}> ${esc(ol)}</label>`
      )
      .join('');
    return `<div class="field"><fieldset class="radio-group" aria-label="${esc(f.label)}"><legend>${esc(f.label)}</legend>${hintHtml}<div class="radio-options">${opts}</div></fieldset></div>`;
  }
  if (f.type === 'select') {
    const opts = ['<option value="">— Select —</option>']
      .concat(
        f.options.map(
          ([ov, ol]) =>
            `<option value="${esc(ov)}"${val === ov ? ' selected' : ''}>${esc(ol)}</option>`
        )
      )
      .join('');
    return `<div class="field"><label for="${esc(id)}">${esc(f.label)}</label>${hintHtml}<select id="${esc(id)}" class="select" data-section="${esc(secKey)}" data-field="${esc(f.key)}">${opts}</select></div>`;
  }
  if (f.type === 'checkbox') {
    return `<div class="field"><label class="checkbox-label"><input id="${esc(id)}" type="checkbox" class="checkbox-input" data-section="${esc(secKey)}" data-field="${esc(f.key)}"${val ? ' checked' : ''}> ${esc(f.label)}</label>${hintHtml}</div>`;
  }
  if (f.type === 'textarea') {
    return `<div class="field"><label for="${esc(id)}">${esc(f.label)}</label>${hintHtml}<textarea id="${esc(id)}" class="textarea" rows="3" placeholder="${esc(f.placeholder)}" data-section="${esc(secKey)}" data-field="${esc(f.key)}">${esc(val ?? '')}</textarea></div>`;
  }
  if (f.type === 'number') {
    const minAttr = f.min !== null && f.min !== undefined ? ` min="${f.min}"` : '';
    const maxAttr = f.max !== null && f.max !== undefined ? ` max="${f.max}"` : '';
    const stepAttr = f.step !== null && f.step !== undefined ? ` step="${f.step}"` : ' step="any"';
    return `<div class="field"><label for="${esc(id)}">${esc(f.label)}</label>${hintHtml}<input id="${esc(id)}" type="number" class="text-input"${minAttr}${maxAttr}${stepAttr} placeholder="${esc(f.placeholder)}" value="${val === null || val === undefined ? '' : esc(val)}" data-section="${esc(secKey)}" data-field="${esc(f.key)}"></div>`;
  }
  const inputType = f.type === 'date' || f.type === 'datetime-local' ? f.type : 'text';
  const cls = inputType === 'text' ? 'text-input' : 'text-input date-input';
  return `<div class="field"><label for="${esc(id)}">${esc(f.label)}</label>${hintHtml}<input id="${esc(id)}" type="${inputType}" class="${cls}" placeholder="${esc(f.placeholder)}" value="${esc(val ?? '')}" data-section="${esc(secKey)}" data-field="${esc(f.key)}"></div>`;
}

function renderForm() {
  const stepList = document.getElementById('step-list');
  if (stepList) {
    stepList.innerHTML = STEPS.map(
      (st) =>
        `<li class="step-list-item"><a href="#step-${st.number}">${st.number}. ${esc(st.shortTitle)}</a></li>`
    ).join('');
  }
  const container = document.getElementById('form-sections');
  if (!container) return;
  container.innerHTML = STEPS.map(
    (st) =>
      `<fieldset class="fieldset" id="step-${st.number}"><legend>Step ${st.number} of ${STEPS.length} — ${esc(st.title)}</legend><p class="hint">${esc(st.hint)}</p>${st.fields.map((f) => renderField(st.sectionKey, f)).join('')}</fieldset>`
  ).join('');

  container.querySelectorAll('input, select, textarea').forEach((el) => {
    const handler = () => {
      const sec = el.dataset.section;
      const fld = el.dataset.field;
      if (!sec || !fld) return;
      const target = FLAT_STATE ? state : state[sec];
      if (el.type === 'checkbox') {
        target[fld] = el.checked;
      } else if (el.type === 'number') {
        target[fld] = el.value === '' ? null : Number(el.value);
      } else {
        target[fld] = el.value;
      }
      saveState(state);
      updateProgress();
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });
  updateProgress();
}

function validate() {
  const errs = [];
  for (const [sec, fld, label] of UI_REQUIRED) {
    const v = (FLAT_STATE ? state : state[sec] || {})[fld];
    if (v === '' || v === null || v === undefined) {
      errs.push({ id: `${sec}-${fld}`, message: `${label} is required.` });
    }
  }
  const box = document.getElementById('error-summary');
  if (!box) return errs.length === 0;
  if (errs.length > 0) {
    box.hidden = false;
    box.innerHTML = `<h2>Please fix the following before submitting</h2><ul>${errs
      .map((e) => `<li><a href="#${esc(e.id)}">${esc(e.message)}</a></li>`)
      .join('')}</ul>`;
    box.scrollIntoView({ behavior: 'smooth' });
    return false;
  }
  box.hidden = true;
  box.innerHTML = '';
  return true;
}

function renderReport(result) {
  const el = document.getElementById('report');
  if (!el) return;
  const scoreText =
    result.score === null || result.score === undefined ? 'Incomplete' : String(result.score);
  const rulesHtml = (result.firedRules || [])
    .map(
      (r) =>
        `<tr><td>${esc(r.id)}</td><td>${esc(r.category)}</td><td>${esc(r.points)}</td><td>${esc(r.description)}</td></tr>`
    )
    .join('');
  const flagsHtml = (result.flaggedIssues || [])
    .map(
      (f) =>
        `<li class="flag-item flag-${esc(f.priority)}"><strong>[${esc(priorityLabel(f.priority))}]</strong> ${esc(f.description)}<br><em>Suggested action:</em> ${esc(f.suggestedAction)}</li>`
    )
    .join('');
  el.innerHTML = `
    <div class="report-banner ${esc(bandClass(result.riskBand))}">
      <h2>COWS Scale report</h2>
      <p class="report-score">Score: <strong>${esc(scoreText)}</strong> — <strong>${esc(bandLabel(result.riskBand, result.complete))}</strong></p>
      <p>${esc(result.recommendedAction || 'Complete all required scored items to determine the recommended action.')}</p>
    </div>
    <h3>Flagged issues (${(result.flaggedIssues || []).length})</h3>
    ${flagsHtml ? `<ul class="flag-list">${flagsHtml}</ul>` : '<p>No safety flags raised.</p>'}
    <h3>Fired rules (${(result.firedRules || []).length})</h3>
    ${rulesHtml ? `<table class="report-table"><thead><tr><th>Rule</th><th>Category</th><th>Points</th><th>Description</th></tr></thead><tbody>${rulesHtml}</tbody></table>` : '<p>No scoring rules fired.</p>'}
  `;
}

function handleSubmit() {
  if (!validate()) return;
  lastResult = calculateGrade(state);
  renderReport(lastResult);
  document.getElementById('report')?.scrollIntoView({ behavior: 'smooth' });
}

function handleReset() {
  state = emptyAssessment();
  clearState();
  clearReport();
  const box = document.getElementById('error-summary');
  if (box) {
    box.hidden = true;
    box.innerHTML = '';
  }
  renderForm();
}

window.__FORM_STATE__ = {
  slug: 'clinical-opiate-withdrawal-scale',
  getState: () => state,
  setState: (next) => {
    state = mergeIntoDefaults(next);
    saveState(state);
    renderForm();
  },
  reset: handleReset,
  get hadDraftAtLoad() {
    return hadDraftAtLoad;
  }
};

document.getElementById('submit-btn')?.addEventListener('click', handleSubmit);
document.getElementById('reset-btn')?.addEventListener('click', handleReset);
renderForm();
