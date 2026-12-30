<script lang="ts">
  import { goto } from '$app/navigation';
  import DataGrid, {
    type DataGridColumn,
    type DataGridRow
  } from '@lilydesignsystem/svelte-data-grid';
  import { sampleAssessmentRows } from '#lib/data/sample-reports.js';
  import { bandLabel } from '#lib/engine/utils.js';

  let bandFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter((r) => bandFilter === '' || r.riskBand === bandFilter)
  );

  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Assessment' },
    { id: 'patientIdentifier', header: 'Patient ID', sortable: true },
    { id: 'patientName', header: 'Patient', sortable: true },
    { id: 'assessedDate', header: 'Assessed', sortable: true },
    { id: 'score', header: 'Score', sortable: true },
    {
      id: 'riskBand',
      header: 'Band',
      sortable: true,
      format: (v: unknown) => bandLabel(String(v ?? ''))
    },
    { id: 'flagCount', header: 'Flags', sortable: true }
  ];

  let sort = $state<{ columnId: string; direction: 'ascending' | 'descending' | 'none' }>({
    columnId: 'patientName',
    direction: 'ascending'
  });

  function open(_row: DataGridRow, id: string) {
    goto(`/ankle-brachial-pressure-index-calculator/abpi-dopplers/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">ABPI Calculator clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Handheld Doppler peripheral arterial disease (PAD) and compression-safety calculator
        dividing highest ankle systolic pressure by highest brachial systolic pressure.
      </p>
    </div>
    <a
      href="/ankle-brachial-pressure-index-calculator/abpi-dopplers/new"
      class="button"
      data-variant="primary"
    >
      New assessment
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Band</span>
      <select class="select inline-block w-auto" bind:value={bandFilter}>
        <option value="">All</option>
        <option value="normal-abpi">Normal (0.90–1.30)</option>
        <option value="mild-moderate-pad">Mild–Moderate PAD (0.50–0.89)</option>
        <option value="severe-pad-cli">Severe PAD / CLI (&lt;0.50)</option>
        <option value="non-compressible-calcified">Non-Compressible (&gt;1.30)</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="ABPI Calculator clinician dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} assessments</p>
</main>
