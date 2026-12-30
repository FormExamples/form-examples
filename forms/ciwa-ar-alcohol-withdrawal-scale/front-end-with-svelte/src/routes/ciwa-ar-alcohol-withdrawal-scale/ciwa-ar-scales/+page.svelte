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
    goto(`/ciwa-ar-alcohol-withdrawal-scale/ciwa-ar-scales/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">CIWA-Ar Scale clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Clinical Institute Withdrawal Assessment for Alcohol, Revised (0–67): 10-item bedside scale
        guiding symptom-triggered benzodiazepine therapy.
      </p>
    </div>
    <a
      href="/ciwa-ar-alcohol-withdrawal-scale/ciwa-ar-scales/new"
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
        <option value="absent-or-mild">Absent / Mild (0–9)</option>
        <option value="moderate-withdrawal">Moderate (10–19)</option>
        <option value="severe-withdrawal">Severe (&gt;=20)</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="CIWA-Ar Scale clinician dashboard"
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
