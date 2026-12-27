import { sampleAuthorizations } from './sample-data.js';

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderRow(a) {
  const tr = document.createElement('tr');
  tr.className = 'data-table-row';
  tr.innerHTML = `
    <td class="data-table-td">${esc(a.patientName)}</td>
    <td class="data-table-td">${esc(a.recipientOrganization)}</td>
    <td class="data-table-td">${esc(a.primaryPurpose)}</td>
    <td class="data-table-td">${esc((a.categories || []).join(', '))}</td>
    <td class="data-table-td">${esc(a.expirationDate ?? '')}</td>
    <td class="data-table-td"><span class="badge ${esc(a.validityStatus)}">${esc(a.validityStatus)}</span></td>
    <td class="data-table-td"><span class="flag-count ${a.highPriorityFlags > 0 ? 'high' : ''}">${esc(a.highPriorityFlags)}</span></td>
    <td class="data-table-td">${esc(a.signatureDate ?? '')}</td>
  `;
  return tr;
}

function main() {
  const tbody = document.getElementById('rows');
  tbody.replaceChildren(...sampleAuthorizations.map(renderRow));
}

window.addEventListener('DOMContentLoaded', main);
