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
  import { sampleDirectiveRows } from '#lib/data/sample-reports.js';
  import { readinessClassLabel } from '#lib/engine/utils.js';

  let readinessFilter = $state('');

  const rows = $derived(
    sampleDirectiveRows.filter(
      (r) => readinessFilter === '' || r.readinessClass === readinessFilter
    )
  );

  // SVAR DataGrid columns. The readiness class renders through the shared engine output so
  // the dashboard and report stay aligned.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Directive' },
    { id: 'state', header: 'State', sortable: true },
    { id: 'principalName', header: 'Principal', sortable: true },
    { id: 'agentName', header: 'Agent', sortable: true },
    { id: 'reviewerName', header: 'Reviewer', sortable: true },
    { id: 'signedDate', header: 'Signed', sortable: true },
    {
      id: 'readinessClass',
      header: 'Readiness',
      sortable: true,
      format: fmt((v: string) => readinessClassLabel(v as never))
    },
    { id: 'flagCount', header: 'Flags', sortable: true }
  ];

  let sort = $state<{ columnId: string; direction: 'ascending' | 'descending' | 'none' }>({
    columnId: 'principalName',
    direction: 'ascending'
  });

  // Open a record when its row is activated (click, or Enter on a cell).
  function open(_row: DataGridRow, id: string) {
    goto(
      `/united-states-health-care-power-of-attorney/united-states-health-care-powers-of-attorney/${id}`
    );
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">
        Health care power of attorney reviewer dashboard
      </h1>
      <p class="mt-1 text-sm text-base-content/70">
        Readiness class, state, and flag counts for directives, computed by the shared engine.
        Select a row to open the directive. This dashboard classifies completeness and signing
        formalities — it is not legal advice.
      </p>
    </div>
    <a
      href="/united-states-health-care-power-of-attorney/united-states-health-care-powers-of-attorney/new"
      class="button"
      data-variant="primary"
    >
      New directive
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Readiness</span>
      <select class="select inline-block w-auto" bind:value={readinessFilter}>
        <option value="">All</option>
        <option value="ready-to-execute">Ready to execute</option>
        <option value="incomplete">Incomplete</option>
        <option value="execution-risk">Execution risk</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Health care power of attorney reviewer dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} directives</p>
</main>
