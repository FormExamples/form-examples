<script lang="ts">
  import { goto } from '$app/navigation';
  import DataGrid, {
    type DataGridColumn,
    type DataGridRow
  } from '@lilydesignsystem/svelte-data-grid';

  // A column's template, typed as it was written, as a DataGrid format. A missing
  // value (null, undefined or '') is left to the grid's emptyValue.
  const fmt =
    <T,>(template: (value: T, row: DataGridRow) => string) =>
    (value: unknown, row: DataGridRow): string =>
      value === null || value === undefined || value === '' ? '' : template(value as T, row);
  import { sampleAssessmentRows } from '#lib/data/sample-reports.js';
  import type { MECCategory, MECStatus, RiskLevel } from '#lib/engine/types.js';
  import { mecCategoryShort, riskLevelLabel } from '#lib/engine/utils.js';

  // A withheld category is null, which must read "Incomplete" and not blank.
  const mec = (statusField: string) => (value: unknown, row: DataGridRow) =>
    mecCategoryShort(value as MECCategory | null, row[statusField] as MECStatus);

  let riskFilter = $state('');
  let chcFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (riskFilter === '' || (r.riskLevel || 'incomplete') === riskFilter) &&
        (chcFilter === '' || String(r.chcMEC) === chcFilter)
    )
  );

  // SVAR DataGrid columns. Per-method UK MEC categories and the overall risk
  // render through the shared engine output so the dashboard and report stay
  // aligned.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Assessment' },
    {
      id: 'patientName',
      header: 'Patient',
      sortable: true
    },

    {
      id: 'assessedDate',
      header: 'Assessed',
      sortable: true
    },

    {
      id: 'chcMEC',
      header: 'CHC',
      sortable: true,
      format: mec('chcStatus')
    },
    {
      id: 'popMEC',
      header: 'POP',
      sortable: true,
      format: mec('popStatus')
    },
    {
      id: 'riskLevel',
      header: 'Overall risk',
      sortable: true,
      format: (value, row) => {
        const label = riskLevelLabel(value as RiskLevel);
        return row.provisional ? `At least ${label}` : label;
      }
    },

    {
      id: 'vteFlag',
      header: 'VTE risk',
      format: fmt((v: boolean) => (v ? 'Yes' : 'No'))
    },

    {
      id: 'smokerFlag',
      header: 'Smoker',
      format: fmt((v: boolean) => (v ? 'Yes' : 'No'))
    },
    { id: 'flagCount', header: 'Flags', sortable: true }
  ];

  let sort = $state<{ columnId: string; direction: 'ascending' | 'descending' | 'none' }>({
    columnId: 'patientName',
    direction: 'ascending'
  });

  // Open a record when its row is activated (click, or Enter on a cell).
  function open(_row: DataGridRow, id: string) {
    goto(`/birth-control-assessment/birth-control-assessments/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Birth control clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Per-method UK MEC categories and overall risk for assessed patients, computed by the shared
        engine. Select a row to open the assessment.
      </p>
    </div>
    <a
      href="/birth-control-assessment/birth-control-assessments/new"
      class="button"
      data-variant="primary"
    >
      New assessment
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Overall risk</span>
      <select class="select inline-block w-auto" bind:value={riskFilter}>
        <option value="">All</option>
        <option value="low">Low</option>
        <option value="moderate">Moderate</option>
        <option value="high">High</option>
        <option value="critical">Critical</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">CHC eligibility</span>
      <select class="select inline-block w-auto" bind:value={chcFilter}>
        <option value="">All</option>
        <option value="1">MEC 1</option>
        <option value="2">MEC 2</option>
        <option value="3">MEC 3</option>
        <option value="4">MEC 4</option>
        <option value="null">Incomplete</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Birth control clinician dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} patients</p>
</main>
