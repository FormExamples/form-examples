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

  let severityFilter = $state('');
  let riskFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (severityFilter === '' || (r.severity || 'Incomplete') === severityFilter) &&
        (riskFilter === '' || (r.riskClassification || 'Incomplete') === riskFilter)
    )
  );

  // SVAR DataGrid columns. The MRS score / severity and HRT risk
  // classification render through the shared engine output so the dashboard
  // and report stay aligned.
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
      id: 'mrsScore',
      header: 'MRS',
      sortable: true,
      format: (_value, row) => String(row.mrsLabel)
    },
    {
      id: 'severity',
      header: 'Severity',
      sortable: true,
      format: (value, row) =>
        value === '' ? 'Incomplete' : row.provisional ? `At least ${value}` : String(value)
    },
    {
      id: 'riskClassification',
      header: 'HRT risk',
      sortable: true,
      format: (_value, row) => String(row.riskLabel)
    },

    {
      id: 'currentHRTFlag',
      header: 'On HRT',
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
    goto(`/hormone-replacement-therapy-assessment/hormone-replacement-therapy-assessments/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">HRT clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        MRS score / severity and HRT risk classification for assessed patients, computed by the
        shared engine. Select a row to open the assessment.
      </p>
    </div>
    <a
      href="/hormone-replacement-therapy-assessment/hormone-replacement-therapy-assessments/new"
      class="button"
      data-variant="primary"
    >
      New assessment
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Severity</span>
      <select class="select inline-block w-auto" bind:value={severityFilter}>
        <option value="">All</option>
        <option value="No/Minimal">No/Minimal</option>
        <option value="Mild">Mild</option>
        <option value="Moderate">Moderate</option>
        <option value="Severe">Severe</option>
        <option value="Incomplete">Incomplete</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">HRT risk</span>
      <select class="select inline-block w-auto" bind:value={riskFilter}>
        <option value="">All</option>
        <option value="Favourable">Favourable</option>
        <option value="Acceptable">Acceptable</option>
        <option value="Cautious">Cautious</option>
        <option value="Contraindicated">Contraindicated</option>
        <option value="Incomplete">Incomplete</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="HRT clinician dashboard"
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
