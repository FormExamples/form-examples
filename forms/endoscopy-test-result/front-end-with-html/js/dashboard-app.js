import { sampleReports } from './data.js';
import { bandClass, bandLabel } from './types.js';

let assessments = [...sampleReports];
const filters = { search: '', band: '' };
const sortState = { key: 'patientName', direction: 'asc' };

const columns = [
  { key: 'id', label: 'Report' },
  { key: 'patientName', label: 'Patient Name' },
  { key: 'procedure', label: 'Procedure' },
  { key: 'reportedDate', label: 'Reported' },
  { key: 'resultClassification', label: 'Classification' },
  { key: 'followUpUrgency', label: 'Urgency' },
  { key: 'flagCount', label: 'Flags' }
];

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function filtered() {
  const q = filters.search.trim().toLowerCase();
  return assessments
    .filter((r) => {
      if (q && !`${r.id} ${r.patientName} ${r.procedure}`.toLowerCase().includes(q)) return false;
      if (filters.band && r.resultClassification !== filters.band) return false;
      return true;
    })
    .sort((a, b) => {
      const av = a[sortState.key] ?? '';
      const bv = b[sortState.key] ?? '';
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortState.direction === 'asc' ? cmp : -cmp;
    });
}

function render() {
  const head = document.getElementById('patients-table-head');
  const body = document.getElementById('patients-table-body');
  const empty = document.getElementById('patients-empty-message');
  const count = document.getElementById('filter-count');
  const clearBtn = document.getElementById('filter-clear-btn');
  if (!head || !body) return;

  head.innerHTML = columns
    .map((c) => {
      const active = sortState.key === c.key;
      const aria = active ? (sortState.direction === 'asc' ? 'ascending' : 'descending') : 'none';
      return `<th scope="col" aria-sort="${aria}"><button type="button" class="sort-btn" data-key="${c.key}">${esc(c.label)}</button></th>`;
    })
    .join('');

  head.querySelectorAll('.sort-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.key;
      if (sortState.key === k) {
        sortState.direction = sortState.direction === 'asc' ? 'desc' : 'asc';
      } else {
        sortState.key = k;
        sortState.direction = 'asc';
      }
      render();
    });
  });

  const rows = filtered();
  if (count) count.textContent = `Showing ${rows.length} of ${assessments.length} reports`;
  if (clearBtn) clearBtn.hidden = filters.search === '' && filters.band === '';
  if (empty) empty.hidden = rows.length > 0;

  body.innerHTML = rows
    .map(
      (r) =>
        `<tr><td>${esc(r.id)}</td><td>${esc(r.patientName)}</td><td>${esc(r.procedure)}</td><td>${esc(r.reportedDate)}</td><td><span class="badge ${esc(bandClass(r.resultClassification))}">${esc(bandLabel(r.resultClassification))}</span></td><td>${esc(r.followUpUrgency || 'Incomplete')}</td><td>${esc(r.flagCount)}</td></tr>`
    )
    .join('');
}

document.getElementById('filter-search')?.addEventListener('input', (e) => {
  filters.search = e.target.value;
  render();
});
document.getElementById('filter-band')?.addEventListener('change', (e) => {
  filters.band = e.target.value;
  render();
});
document.getElementById('filter-clear-btn')?.addEventListener('click', () => {
  filters.search = '';
  filters.band = '';
  const s = document.getElementById('filter-search');
  const b = document.getElementById('filter-band');
  if (s) s.value = '';
  if (b) b.value = '';
  render();
});

render();
