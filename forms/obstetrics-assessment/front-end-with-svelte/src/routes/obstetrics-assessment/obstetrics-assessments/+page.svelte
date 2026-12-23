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
  import { riskLevelShortLabel } from '#lib/engine/utils.js';

  let riskFilter = $state('');
  let pathwayFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (riskFilter === '' || r.riskLevel === riskFilter) &&
        (pathwayFilter === '' || r.carePathway === pathwayFilter)
    )
  );

  // SVAR DataGrid columns. The risk level and care pathway render through the
  // shared engine output so the dashboard and report stay aligned.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Assessment' },
    { id: 'patientName', header: 'Patient', sortable: true },
    { id: 'assessedDate', header: 'Booked', sortable: true },
    { id: 'gestation', header: 'Gestation', sortable: true },
    {
      id: 'riskLevel',
      header: 'Risk level',
      sortable: true,
      format: (v: unknown) => riskLevelShortLabel(String(v ?? '') as never)
    },

    {
      id: 'carePathway',
      header: 'Care pathway',
      sortable: true
    },

    {
      id: 'safeguardingFlag',
      header: 'Safeguarding',
      format: fmt((v: boolean) => (v ? 'Yes' : 'No'))
    },
    {
      id: 'mentalHealthFlag',
      header: 'Mental health',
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
    goto(`/obstetrics-assessment/obstetrics-assessments/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Maternity team dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        NG201 antenatal risk level and recommended care pathway for assessed pregnancies, computed
        by the shared engine. Select a row to open the assessment.
      </p>
    </div>
    <a
      href="/obstetrics-assessment/obstetrics-assessments/new"
      class="button"
      data-variant="primary"
    >
      New assessment
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Risk level</span>
      <select class="select inline-block w-auto" bind:value={riskFilter}>
        <option value="">All</option>
        <option value="low">Low</option>
        <option value="moderate">Moderate</option>
        <option value="high">High</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Care pathway</span>
      <select class="select inline-block w-auto" bind:value={pathwayFilter}>
        <option value="">All</option>
        <option value="Midwifery-led">Midwifery-led</option>
        <option value="Shared / Obstetric">Shared / Obstetric</option>
        <option value="Consultant-led">Consultant-led</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Maternity team dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} pregnancies</p>
</main>
