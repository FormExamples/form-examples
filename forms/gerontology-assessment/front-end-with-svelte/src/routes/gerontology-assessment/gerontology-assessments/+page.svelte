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
  import { cfsScoreLabel, cfsSeverityBand, cognitiveStatusLabel } from '#lib/engine/utils.js';

  let bandFilter = $state('');
  let cognitiveFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (bandFilter === '' || cfsSeverityBand(r.cfsScore) === bandFilter) &&
        (cognitiveFilter === '' || r.cognitiveStatus === cognitiveFilter)
    )
  );

  // SVAR DataGrid columns. The CFS score, cognitive status and flag count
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
      id: 'cfsScore',
      header: 'CFS',
      sortable: true,
      format: (value) => (value === null ? 'Incomplete' : cfsScoreLabel(value as number))
    },
    {
      id: 'cognitiveStatus',
      header: 'Cognition',
      sortable: true,
      format: fmt((v: string) => cognitiveStatusLabel(v))
    },

    {
      id: 'fallsFlag',
      header: 'Falls',
      format: fmt((v: boolean) => (v ? 'Yes' : 'No'))
    },

    {
      id: 'polypharmacyFlag',
      header: 'Polypharmacy',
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
    goto(`/gerontology-assessment/gerontology-assessments/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Gerontology clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Clinical Frailty Scale score, cognitive status and flagged issues for assessed patients.
        Select a row to open the assessment.
      </p>
    </div>
    <a
      href="/gerontology-assessment/gerontology-assessments/new"
      class="button"
      data-variant="primary"
    >
      New assessment
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Frailty band</span>
      <select class="select inline-block w-auto" bind:value={bandFilter}>
        <option value="">All</option>
        <option value="fit">Fit (CFS 1–3)</option>
        <option value="vulnerable">Very mild frailty (CFS 4)</option>
        <option value="frail">Mild or moderate frailty (CFS 5–6)</option>
        <option value="severe">Severe frailty or terminally ill (CFS 7–9)</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Cognition</span>
      <select class="select inline-block w-auto" bind:value={cognitiveFilter}>
        <option value="">All</option>
        <option value="normal">Normal</option>
        <option value="mild-impairment">Mild impairment</option>
        <option value="moderate-impairment">Moderate impairment</option>
        <option value="severe-impairment">Severe impairment</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Gerontology clinician dashboard"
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
