import { calculateGrade } from './grader.js';
import { bandClass, bandLabel, emptyAssessment, priorityLabel } from './types.js';

const STORAGE_KEY = 'endoscopy-test-result.front-end-with-html.v1';
const STEPS = [
  {
    "number": 1,
    "title": "Report identification",
    "shortTitle": "Report",
    "hint": "Link to the originating endoscopy request and record dates and report status.",
    "sectionKey": "report",
    "fields": [
      {
        "key": "originatingRequestReference",
        "label": "Originating request reference",
        "type": "text",
        "required": false,
        "placeholder": "e.g. END-REQ-2026-001",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "reportStatus",
        "label": "Report status",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "preliminary",
            "Preliminary"
          ],
          [
            "final",
            "Final"
          ],
          [
            "amended",
            "Amended"
          ],
          [
            "cancelled",
            "Cancelled"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "performedDate",
        "label": "Date performed",
        "type": "date",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "reportedDate",
        "label": "Date reported",
        "type": "date",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      }
    ]
  },
  {
    "number": 2,
    "title": "Procedure details",
    "shortTitle": "Procedure",
    "hint": "Record the GI endoscopy modality, anatomical extent, preparation quality, and sedation.",
    "sectionKey": "procedure",
    "fields": [
      {
        "key": "procedure",
        "label": "Endoscopy procedure",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "ogd",
            "OGD / gastroscopy"
          ],
          [
            "colonoscopy",
            "Colonoscopy"
          ],
          [
            "flexible-sigmoidoscopy",
            "Flexible sigmoidoscopy"
          ],
          [
            "ercp",
            "ERCP"
          ],
          [
            "eus",
            "Endoscopic ultrasound (EUS)"
          ],
          [
            "capsule",
            "Capsule endoscopy"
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
        "key": "extentReached",
        "label": "Anatomical extent reached",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "d2-duodenum",
            "Second part of duodenum (D2)"
          ],
          [
            "caecum",
            "Caecum"
          ],
          [
            "terminal-ileum",
            "Terminal ileum"
          ],
          [
            "biliary-tree",
            "Biliary / pancreatic duct"
          ],
          [
            "incomplete",
            "Incomplete"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "preparationQuality",
        "label": "Mucosal visibility / preparation quality",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "excellent",
            "Excellent"
          ],
          [
            "good",
            "Good"
          ],
          [
            "adequate",
            "Adequate"
          ],
          [
            "poor",
            "Poor / obscured"
          ]
        ],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "sedationUsed",
        "label": "Sedation / analgesia administered",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "clinicalHistory",
        "label": "Clinical history & indication",
        "type": "textarea",
        "required": false,
        "placeholder": "Indication and clinical question...",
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
    "title": "Structured findings & complications",
    "shortTitle": "Findings",
    "hint": "Record structured pathology, tissue sampling, and any procedural complication.",
    "sectionKey": "findings",
    "fields": [
      {
        "key": "massOrMalignancy",
        "label": "Mass lesion or suspected malignancy",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "activeBleeding",
        "label": "Active GI bleeding identified",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "varicesFound",
        "label": "Oesophageal or gastric varices",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "strictureFound",
        "label": "Stricture or luminal obstruction",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "ulcerFound",
        "label": "Peptic or mucosal ulcer",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "barrettsOesophagus",
        "label": "Barrett oesophagus",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "polypsFound",
        "label": "Polyp(s) identified",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "inflammationFound",
        "label": "Mucosal inflammation (oesophagitis / gastritis / colitis)",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "biopsyTaken",
        "label": "Biopsy or polypectomy specimen taken",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "complication",
        "label": "Procedural complication",
        "type": "select",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [
          [
            "none",
            "None"
          ],
          [
            "bleeding",
            "Procedural bleeding"
          ],
          [
            "perforation",
            "Suspected perforation"
          ],
          [
            "other",
            "Other"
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
    "title": "Impression & communication",
    "shortTitle": "Impression",
    "hint": "Summarize findings, clinical impression, surveillance plan, and critical-result communication.",
    "sectionKey": "impression",
    "fields": [
      {
        "key": "findingsNarrative",
        "label": "Findings narrative",
        "type": "textarea",
        "required": false,
        "placeholder": "Detailed mucosal and anatomical findings...",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "impression",
        "label": "Clinical impression",
        "type": "textarea",
        "required": false,
        "placeholder": "Primary endoscopic diagnosis...",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "reportingCategory",
        "label": "Structured reporting label",
        "type": "text",
        "required": false,
        "placeholder": "e.g. Prague C2M4 / Forrest Ib / Normal",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "recommendedFollowUp",
        "label": "Recommended follow-up",
        "type": "textarea",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "criticalResultCommunicated",
        "label": "Critical result communicated to clinical team",
        "type": "checkbox",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      },
      {
        "key": "reportedTo",
        "label": "Communicated to (name & role)",
        "type": "text",
        "required": false,
        "placeholder": "",
        "hint": "",
        "options": [],
        "min": null,
        "max": null,
        "step": null
      }
    ]
  }
];
const UI_REQUIRED = [["report", "reportStatus", "Report status"], ["procedure", "procedure", "Endoscopy procedure"]];

const FLAT_STATE = true;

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
    `${result.reportCompletenessPercent ?? 0}% complete`;
  const rulesHtml = (result.firedRules || [])
    .map(
      (r) =>
        `<tr><td>${esc(r.id)}</td><td>${esc(r.category)}</td><td>${esc(r.points)}</td><td>${esc(r.description)}</td></tr>`
    )
    .join('');
  const flagsHtml = (result.flags || [])
    .map(
      (f) =>
        `<li class="flag-item flag-${esc(f.priority)}"><strong>[${esc(priorityLabel(f.priority))}]</strong> ${esc(f.description)}<br><em>Suggested action:</em> ${esc(f.suggestedAction)}</li>`
    )
    .join('');
  el.innerHTML = `
    <div class="report-banner ${esc(bandClass(result.resultClassification))}">
      <h2>Endoscopy Result report</h2>
      <p class="report-score">Score: <strong>${esc(scoreText)}</strong> — <strong>${esc(bandLabel(result.resultClassification, result.complete))}</strong></p>
      <p>${esc(result.recommendedAction || 'Complete all required scored items to determine the recommended action.')}</p>
    </div>
    <h3>Flagged issues (${(result.flags || []).length})</h3>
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
  slug: 'endoscopy-test-result',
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
