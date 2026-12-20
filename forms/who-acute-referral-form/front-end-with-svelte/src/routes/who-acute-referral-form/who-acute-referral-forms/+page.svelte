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
  import { modeOfTransferLabel } from '#lib/engine/utils.js';
  import type { ModeOfTransfer } from '#lib/engine/types.js';

  let completenessFilter = $state('');
  let modeFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (completenessFilter === '' || r.completeness === completenessFilter) &&
        (modeFilter === '' || r.modeOfTransfer === modeFilter)
    )
  );

  // SVAR DataGrid columns. Completeness status, transport mode, and flag counts
  // render through the shared engine output so the dashboard and report stay
  // aligned.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Referral' },
    { id: 'patientName', header: 'Patient', sortable: true },
    { id: 'referralDate', header: 'Date', sortable: true },
    {
      id: 'initiatingFacility',
      header: 'From (initiating)',
      sortable: true
    },

    {
      id: 'referralFacility',
      header: 'To (referral)',
      sortable: true
    },

    {
      id: 'modeOfTransfer',
      header: 'Mode',
      sortable: true,
      format: fmt((v: ModeOfTransfer) => modeOfTransferLabel(v))
    },

    {
      id: 'primaryDiagnosis',
      header: 'Diagnosis',
      sortable: true
    },

    {
      id: 'completeness',
      header: 'Status',
      sortable: true,
      format: fmt((v: string) => (v === 'complete' ? 'Complete' : 'Incomplete'))
    },
    {
      id: 'completionPercent',
      header: 'Complete %',
      sortable: true,
      format: fmt((v: number) => `${v}%`)
    },
    { id: 'urgentFlagCount', header: 'Urgent', sortable: true },
    { id: 'flagCount', header: 'Flags', sortable: true }
  ];

  let sort = $state<{ columnId: string; direction: 'ascending' | 'descending' | 'none' }>({
    columnId: 'patientName',
    direction: 'ascending'
  });

  // Open a record when its row is activated (click, or Enter on a cell).
  function open(_row: DataGridRow, id: string) {
    goto(`/who-acute-referral-form/who-acute-referral-forms/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Acute referral clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Completeness status, transport mode, and flagged-issue counts for each referral, computed by
        the shared engine. Select a row to open the referral.
      </p>
    </div>
    <a
      href="/who-acute-referral-form/who-acute-referral-forms/new"
      class="button"
      data-variant="primary"
    >
      New referral
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Status</span>
      <select class="select inline-block w-auto" bind:value={completenessFilter}>
        <option value="">All</option>
        <option value="complete">Complete</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Mode of transfer</span>
      <select class="select inline-block w-auto" bind:value={modeFilter}>
        <option value="">All</option>
        <option value="ground">Ground (ambulance)</option>
        <option value="air">Air</option>
        <option value="sea">Sea</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Acute referral clinician dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} referrals</p>
</main>
