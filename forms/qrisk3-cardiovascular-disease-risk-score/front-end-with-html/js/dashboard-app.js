import { fetchDashboardAssessments } from './api.js';
import { sampleAssessments } from './data.js';

// Connected clinician dashboard: loads live rows from the QRISK3 API first,
// shows zero rows on an empty database, shows an error with Retry on failure,
// and loads synthetic sample rows only when the user opts into demo mode.

// ----------------------------------------------------------------------
// State
// ----------------------------------------------------------------------

/** @type {import('./dashboard-types.js').AssessmentRow[]} */
let assessments = [];
/** @type {'loading' | 'live' | 'error' | 'demo'} */
let dataMode = 'loading';

const filters = {
  search: '',
  setting: '',  // '' | 'general-practice' | 'pharmacy' | 'nhs-health-check' | 'other'
  status: ''    // '' | 'complete' | 'incomplete' | 'not-eligible'
};

// Default sort: patient name ascending, matching the SvelteKit dashboard.
const sortState = {
  key: 'patientName',
  direction: 'asc' // 'asc' | 'desc'
};

// Column definitions — single source of truth for header rendering and the
// row-cell renderer below.
const columns = [
  { key: 'patientIdentifier',  label: 'Patient ID' },
  { key: 'patientName',        label: 'Patient Name' },
  { key: 'careSetting',        label: 'Setting' },
  { key: 'inputStatus',        label: 'Input Status' },
  { key: 'flagCount',          label: 'Flags' }
];

const settingLabels = {
  'general-practice': 'General practice',
  'pharmacy': 'Pharmacy',
  'nhs-health-check': 'NHS Health Check',
  'other': 'Other'
};

const statusLabels = {
  'complete': 'Inputs complete',
  'incomplete': 'Incomplete',
  'not-eligible': 'QRISK3 not valid'
};

// ----------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------

/** Escape user-entered or backend-supplied text for safe rendering. */
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function statusClass(status) {
  if (status === 'not-eligible') return 'risk-critical';
  return status === 'complete' ? '' : 'risk-high';
}

/** A row without a status, as an older back end sends, is not known to be complete. */
function statusLabel(status) {
  return statusLabels[status] || 'Incomplete';
}

function settingLabel(setting) {
  return settingLabels[setting] || setting || 'N/A';
}

function hasActiveFilters() {
  return (
    filters.search !== '' ||
    filters.setting !== '' ||
    filters.status !== ''
  );
}

// ----------------------------------------------------------------------
// Filter + sort
// ----------------------------------------------------------------------

/**
 * @param {import('./dashboard-types.js').AssessmentRow} row
 * @returns {boolean}
 */
function matchesFilters(row) {
  if (filters.search) {
    const term = filters.search.toLowerCase();
    const matches =
      row.patientIdentifier.toLowerCase().includes(term) ||
      row.patientName.toLowerCase().includes(term);
    if (!matches) return false;
  }
  if (filters.setting && row.careSetting !== filters.setting) return false;
  if (filters.status && row.inputStatus !== filters.status) return false;
  return true;
}

/**
 * Compare two rows for the active sort column. The flag count is numeric;
 * everything else uses a locale-aware string compare.
 */
function compareRows(a, b) {
  const key = sortState.key;
  const dir = sortState.direction === 'asc' ? 1 : -1;
  const av = a[key];
  const bv = b[key];

  if (key === 'flagCount') return (av - bv) * dir;

  // Default: string compare (patientIdentifier, patientName, careSetting)
  return String(av).localeCompare(String(bv)) * dir;
}

function visibleRows() {
  return assessments.filter(matchesFilters).slice().sort(compareRows);
}

// ----------------------------------------------------------------------
// Rendering
// ----------------------------------------------------------------------

function renderTableHead() {
  const head = document.getElementById('patients-table-head');
  if (!head) return;
  head.innerHTML = '';

  for (const col of columns) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.dataset.column = col.key;

    let ariaSort = 'none';
    let indicator = '↕'; // up-down arrow
    if (sortState.key === col.key) {
      if (sortState.direction === 'asc') {
        ariaSort = 'ascending';
        indicator = '↑';
      } else {
        ariaSort = 'descending';
        indicator = '↓';
      }
    }
    th.setAttribute('aria-sort', ariaSort);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sort-btn';
    btn.innerHTML =
      `<span>${esc(col.label)}</span>` +
      `<span class="sort-indicator" aria-hidden="true">${indicator}</span>`;
    btn.addEventListener('click', () => onSortClick(col.key));
    th.appendChild(btn);

    head.appendChild(th);
  }
}

function renderTableBody() {
  const body = document.getElementById('patients-table-body');
  const empty = document.getElementById('patients-empty-message');
  if (!body) return;

  const rows = visibleRows();
  body.innerHTML = '';

  if (rows.length === 0) {
    if (empty) {
      if (dataMode === 'error') {
        empty.textContent = 'Live data unavailable. Retry the connection or switch to demo mode.';
      } else if (assessments.length === 0) {
        empty.textContent = 'No assessments recorded in the database.';
      } else {
        empty.textContent = 'No assessments match the current filters.';
      }
      empty.hidden = false;
    }
  } else {
    if (empty) empty.hidden = true;
  }

  for (const row of rows) {
    const tr = document.createElement('tr');
    if (row.inputStatus === 'not-eligible') {
      tr.classList.add('row-critical');
    }

    tr.innerHTML = `
      <td>${esc(row.patientIdentifier)}</td>
      <td>${esc(row.patientName)}</td>
      <td>${esc(settingLabel(row.careSetting))}</td>
      <td><span class="risk-badge ${statusClass(row.inputStatus)}">${esc(statusLabel(row.inputStatus))}</span></td>
      <td>${esc(row.flagCount)}</td>
    `;
    body.appendChild(tr);
  }
}

function renderFilterCount() {
  const el = document.getElementById('filter-count');
  if (!el) return;
  const total = assessments.length;
  const shown = visibleRows().length;
  if (total === 0) {
    el.textContent = 'No assessments to display.';
  } else if (shown === total) {
    el.textContent = `Showing ${total} of ${total} assessments`;
  } else {
    el.textContent = `Showing ${shown} of ${total} assessments`;
  }
}

function renderClearButton() {
  const btn = document.getElementById('filter-clear-btn');
  if (!btn) return;
  btn.hidden = !hasActiveFilters();
}

function renderAll() {
  renderTableHead();
  renderTableBody();
  renderFilterCount();
  renderClearButton();
}

// ----------------------------------------------------------------------
// Event handlers
// ----------------------------------------------------------------------

function onSortClick(key) {
  if (sortState.key === key) {
    sortState.direction = sortState.direction === 'asc' ? 'desc' : 'asc';
  } else {
    sortState.key = key;
    sortState.direction = 'asc';
  }
  renderAll();
}

function bindFilterInputs() {
  const search = document.getElementById('filter-search');
  const setting = document.getElementById('filter-setting');
  const status = document.getElementById('filter-status');
  const clearBtn = document.getElementById('filter-clear-btn');

  if (search) {
    search.addEventListener('input', () => {
      filters.search = search.value;
      renderAll();
    });
  }
  if (setting) {
    setting.addEventListener('change', () => {
      filters.setting = setting.value;
      renderAll();
    });
  }
  if (status) {
    status.addEventListener('change', () => {
      filters.status = status.value;
      renderAll();
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      filters.search = '';
      filters.setting = '';
      filters.status = '';
      if (search) search.value = '';
      if (setting) setting.value = '';
      if (status) status.value = '';
      renderAll();
    });
  }
}

// ----------------------------------------------------------------------
// Bootstrap
// ----------------------------------------------------------------------

function setModeBanners(errorMessage = '') {
  const errBanner = document.getElementById('dashboard-error-banner');
  const errMsg = document.getElementById('dashboard-error-message');
  const demoBanner = document.getElementById('dashboard-demo-banner');
  if (errBanner) errBanner.hidden = dataMode !== 'error';
  if (errMsg && errorMessage) errMsg.textContent = errorMessage;
  if (demoBanner) demoBanner.hidden = dataMode !== 'demo';
}

async function loadLiveAssessments() {
  dataMode = 'loading';
  setModeBanners();
  try {
    const token = document.getElementById('dashboard-api-token')?.value.trim() || '';
    const { items } = await fetchDashboardAssessments(token);
    assessments = items;
    dataMode = 'live';
    setModeBanners();
  } catch (err) {
    assessments = [];
    dataMode = 'error';
    const detail = err instanceof Error ? err.message : 'Network error';
    setModeBanners(`Could not load live assessments (${detail}).`);
  }
  renderAll();
}

function enableDemoMode() {
  assessments = sampleAssessments;
  dataMode = 'demo';
  setModeBanners();
  renderAll();
}

function bindModeControls() {
  const retryBtn = document.getElementById('dashboard-retry-btn');
  const demoBtn = document.getElementById('dashboard-demo-btn');
  const liveBtn = document.getElementById('dashboard-live-btn');
  if (retryBtn) retryBtn.addEventListener('click', () => { loadLiveAssessments(); });
  if (demoBtn) demoBtn.addEventListener('click', enableDemoMode);
  if (liveBtn) liveBtn.addEventListener('click', () => { loadLiveAssessments(); });
}

function init() {
  bindFilterInputs();
  bindModeControls();
  loadLiveAssessments();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
