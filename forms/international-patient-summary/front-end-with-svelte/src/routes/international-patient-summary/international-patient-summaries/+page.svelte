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
  import { completenessLevelLabel } from '#lib/engine/utils.js';
  import type { CompletenessLevel } from '#lib/engine/types.js';

  let completenessFilter = $state('');
  let allergyFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (completenessFilter === '' || r.completeness === completenessFilter) &&
        (allergyFilter === '' || String(r.allergyFlag) === allergyFilter)
    )
  );

  // SVAR DataGrid columns. The completeness level and populated-section counts
  // render through the shared engine output so the dashboard and report stay
  // aligned.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'IPS' },
    {
      id: 'patientName',
      header: 'Patient',
      sortable: true
    },

    {
      id: 'assessedDate',
      header: 'Updated',
      sortable: true
    },

    {
      id: 'completeness',
      header: 'Completeness',
      sortable: true,
      format: fmt((v: string) => completenessLevelLabel(v as CompletenessLevel))
    },
    { id: 'mandatory', header: 'Mandatory', sortable: true },
    { id: 'optional', header: 'Optional', sortable: true },
    {
      id: 'allergyFlag',
      header: 'Allergy',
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
    goto(`/international-patient-summary/international-patient-summaries/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">IPS clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Completeness level and populated-section counts for compiled patient summaries, computed by
        the shared engine. Select a row to open the IPS.
      </p>
    </div>
    <a
      href="/international-patient-summary/international-patient-summaries/new"
      class="button"
      data-variant="primary"
    >
      New IPS
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Completeness</span>
      <select class="select inline-block w-auto" bind:value={completenessFilter}>
        <option value="">All</option>
        <option value="complete">Complete</option>
        <option value="partial">Partial</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Allergy recorded</span>
      <select class="select inline-block w-auto" bind:value={allergyFilter}>
        <option value="">All</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="IPS clinician dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} patient summaries</p>
</main>
