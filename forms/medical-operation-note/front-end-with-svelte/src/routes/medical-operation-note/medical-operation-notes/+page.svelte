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
  import { sampleOperationNoteRows } from '#lib/data/sample-reports.js';
  import { compositeRiskLabel, clavienDindoLabel, countsLabel } from '#lib/engine/utils.js';

  let riskFilter = $state('');
  let urgencyFilter = $state('');

  const rows = $derived(
    sampleOperationNoteRows.filter(
      (r) =>
        (riskFilter === '' || (r.compositeRisk || 'incomplete') === riskFilter) &&
        (urgencyFilter === '' || r.urgency === urgencyFilter)
    )
  );

  // SVAR DataGrid columns. The composite risk, Clavien–Dindo grade, blood-loss
  // band, counts state, never-event flag, and flag count all render through the
  // shared engine output so the dashboard and report stay aligned.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Note' },
    { id: 'patientName', header: 'Patient', sortable: true },
    { id: 'hospital', header: 'Hospital', sortable: true },
    { id: 'surgeon', header: 'Lead surgeon', sortable: true },
    { id: 'procedure', header: 'Primary procedure (OPCS-4)', sortable: true },
    { id: 'urgency', header: 'Urgency', sortable: true },
    {
      id: 'compositeRisk',
      header: 'Composite risk',
      sortable: true,
      emptyValue: 'Incomplete',
      format: fmt((v: string) => compositeRiskLabel(v as never))
    },
    {
      id: 'clavienDindoGrade',
      header: 'Clavien–Dindo',
      sortable: true,
      format: fmt((v: string) => clavienDindoLabel(v as never))
    },

    {
      id: 'estimatedBloodLossMl',
      header: 'EBL (mL)',
      sortable: true
    },

    {
      id: 'countsAgreed',
      header: 'Counts',
      emptyValue: 'Not confirmed',
      format: fmt((v: 'yes' | 'no') => countsLabel(v))
    },

    {
      id: 'neverEventFlagged',
      header: 'Never event',
      format: fmt((v: boolean) => (v ? 'Yes' : 'No'))
    },

    {
      id: 'recoveryDestination',
      header: 'Recovery',
      sortable: true
    },
    { id: 'flagCount', header: 'Flags', sortable: true },
    {
      id: 'signed',
      header: 'Signed',
      format: fmt((v: boolean) => (v ? 'Yes' : 'No'))
    }
  ];

  let sort = $state<{ columnId: string; direction: 'ascending' | 'descending' | 'none' }>({
    columnId: 'patientName',
    direction: 'ascending'
  });

  // Open a record when its row is activated (click, or Enter on a cell).
  function open(_row: DataGridRow, id: string) {
    goto(`/medical-operation-note/medical-operation-notes/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Operation-note clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Composite operative risk, Clavien–Dindo grade, blood loss, counts, and safety flags for
        recorded operations, computed by the shared engine. Select a row to open the note.
      </p>
    </div>
    <a
      href="/medical-operation-note/medical-operation-notes/new"
      class="button"
      data-variant="primary"
    >
      New note
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Composite risk</span>
      <select class="select inline-block w-auto" bind:value={riskFilter}>
        <option value="">All</option>
        <option value="routine">Routine</option>
        <option value="complicated">Complicated</option>
        <option value="high-risk">High-risk</option>
        <option value="critical">Critical</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Urgency</span>
      <select class="select inline-block w-auto" bind:value={urgencyFilter}>
        <option value="">All</option>
        <option value="elective">Elective</option>
        <option value="scheduled">Scheduled</option>
        <option value="urgent">Urgent</option>
        <option value="immediate">Immediate</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Operation-note clinician dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} operations</p>
</main>
