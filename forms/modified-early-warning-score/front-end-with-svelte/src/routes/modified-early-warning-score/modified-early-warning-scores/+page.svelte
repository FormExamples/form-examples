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
  import { riskBandLabel } from '#lib/engine/utils.js';

  const plural = 'modified-early-warning-scores';

  let bandFilter = $state('');
  let triggerFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (bandFilter === '' || r.riskBand === bandFilter) &&
        (triggerFilter === '' || String(r.singleParameterTrigger) === triggerFilter)
    )
  );

  // SVAR DataGrid columns. Aggregate MEWS, risk band, single-parameter trigger,
  // and monitoring frequency render through the shared engine output so the
  // dashboard and report stay aligned.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Assessment' },
    { id: 'patientIdentifier', header: 'Patient identifier', sortable: true },
    { id: 'wardLocation', header: 'Ward / location', sortable: true },
    { id: 'observedDate', header: 'Observed', sortable: true },
    { id: 'mewsScore', header: 'MEWS', sortable: true },
    {
      id: 'riskBand',
      header: 'Risk band',
      sortable: true,
      // A withheld band is '', which must read as "Incomplete", not as a dash.
      format: (v: unknown) => riskBandLabel((v ?? '') as never)
    },
    {
      id: 'singleParameterTrigger',
      header: 'Single-param trigger',
      format: fmt((v: boolean) => (v ? 'Yes' : 'No'))
    },
    { id: 'monitoringFrequency', header: 'Monitoring' },
    { id: 'flagCount', header: 'Flags', sortable: true }
  ];

  let sort = $state<{ columnId: string; direction: 'ascending' | 'descending' | 'none' }>({
    columnId: 'patientIdentifier',
    direction: 'ascending'
  });

  // Open a record when its row is activated (click, or Enter on a cell).
  function open(_row: DataGridRow, id: string) {
    goto(`/modified-early-warning-score/${plural}/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">MEWS clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Aggregate MEWS, risk band, single-parameter-trigger flag, and recommended monitoring
        frequency for assessed patients, computed by the shared engine. Select a row to open the
        assessment.
      </p>
    </div>
    <a href="/modified-early-warning-score/{plural}/new" class="button" data-variant="primary">
      New assessment
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Risk band</span>
      <select class="select inline-block w-auto" bind:value={bandFilter}>
        <option value="">All</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Single-parameter trigger</span>
      <select class="select inline-block w-auto" bind:value={triggerFilter}>
        <option value="">All</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="MEWS clinician dashboard"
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
