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

  let categoryFilter = $state('');
  let dsm5Filter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (categoryFilter === '' || r.category === categoryFilter) &&
        (dsm5Filter === '' || String(r.probableDsm5) === dsm5Filter)
    )
  );

  // SVAR DataGrid columns. PCL-5 total score, severity category, the DSM-5
  // provisional-diagnosis flag, and per-cluster subscores all render through
  // the shared engine output so the dashboard and report stay aligned.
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
      id: 'totalScore',
      header: 'PCL-5 total',
      sortable: true,
      format: fmt((v: number) => `${v} / 80`)
    },
    { id: 'category', header: 'Severity', sortable: true },
    {
      id: 'probableDsm5',
      header: 'Probable PTSD',
      sortable: true,
      format: fmt((v: boolean) => (v ? 'Yes' : 'No'))
    },
    { id: 'clusterB', header: 'B', sortable: true },
    { id: 'clusterC', header: 'C', sortable: true },
    { id: 'clusterD', header: 'D', sortable: true },
    { id: 'clusterE', header: 'E', sortable: true },
    { id: 'flagCount', header: 'Flags', sortable: true }
  ];

  let sort = $state<{ columnId: string; direction: 'ascending' | 'descending' | 'none' }>({
    columnId: 'patientName',
    direction: 'ascending'
  });

  // Open a record when its row is activated (click, or Enter on a cell).
  function open(_row: DataGridRow, id: string) {
    goto(`/post-traumatic-stress-assessment/post-traumatic-stress-assessments/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">PTSD clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        PCL-5 total score, severity category, DSM-5 provisional-diagnosis status, and per-cluster
        subscores for assessed patients, computed by the shared engine. Select a row to open the
        assessment.
      </p>
    </div>
    <a
      href="/post-traumatic-stress-assessment/post-traumatic-stress-assessments/new"
      class="button"
      data-variant="primary"
    >
      New assessment
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Severity</span>
      <select class="select inline-block w-auto" bind:value={categoryFilter}>
        <option value="">All</option>
        <option value="Minimal">Minimal</option>
        <option value="Mild">Mild</option>
        <option value="Moderate">Moderate</option>
        <option value="Severe">Severe</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Probable PTSD</span>
      <select class="select inline-block w-auto" bind:value={dsm5Filter}>
        <option value="">All</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="PTSD clinician dashboard"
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
