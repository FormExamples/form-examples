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

  const plural = 'united-kingdom-maternity-certificates-mat-b1';

  let statusFilter = $state('');
  let partFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (statusFilter === '' || r.status === statusFilter) &&
        (partFilter === '' || r.certificateType === partFilter)
    )
  );

  // SVAR DataGrid columns. The validation status, certificate part, and issuer
  // branch render through the shared engine output so the dashboard and report
  // stay aligned.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Certificate' },
    { id: 'patientName', header: 'Patient', sortable: true },
    { id: 'issueDate', header: 'Issued', sortable: true },
    {
      id: 'certificateType',
      header: 'Part',
      sortable: true,
      format: fmt((v: string) => (v === 'pre' ? 'Part A' : v === 'post' ? 'Part B' : '—'))
    },
    {
      id: 'issuerType',
      header: 'Issuer',
      sortable: true,
      format: fmt((v: string) => (v === 'doctor' ? 'Doctor' : v === 'midwife' ? 'Midwife' : '—'))
    },
    {
      id: 'status',
      header: 'Status',
      sortable: true,
      format: fmt((v: string) => (v === 'complete' ? 'Complete' : 'Incomplete'))
    },
    {
      id: 'weeksBeforeEwc',
      header: 'Weeks to EWC',
      sortable: true,
      format: fmt((v: number | null) => (v == null ? '—' : String(v)))
    },
    { id: 'flagCount', header: 'Flags', sortable: true }
  ];

  let sort = $state<{ columnId: string; direction: 'ascending' | 'descending' | 'none' }>({
    columnId: 'patientName',
    direction: 'ascending'
  });

  // Open a record when its row is activated (click, or Enter on a cell).
  function open(_row: DataGridRow, id: string) {
    goto(`/united-kingdom-maternity-certificate-mat-b1/${plural}/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">MAT B1 issuer dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Validation status, certificate part, and issuer branch for issued certificates, computed by
        the shared engine. Select a row to open the certificate.
      </p>
    </div>
    <a
      href="/united-kingdom-maternity-certificate-mat-b1/{plural}/new"
      class="button"
      data-variant="primary"
    >
      New certificate
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Status</span>
      <select class="select inline-block w-auto" bind:value={statusFilter}>
        <option value="">All</option>
        <option value="complete">Complete</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Certificate part</span>
      <select class="select inline-block w-auto" bind:value={partFilter}>
        <option value="">All</option>
        <option value="pre">Part A — pre-confinement</option>
        <option value="post">Part B — post-confinement</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="MAT B1 issuer dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} certificates</p>
</main>
