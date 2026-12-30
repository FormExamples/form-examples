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
    goto(`/maddrey-discriminant-function-for-alcoholic-hepatitis/maddrey-mdfs/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Maddrey mDF clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Prognostic severity calculator (4.6 × [PT − Control PT] + Bilirubin mg/dL) identifying
        severe alcoholic hepatitis (mDF &gt;= 32) for corticosteroid evaluation.
      </p>
    </div>
    <a
      href="/maddrey-discriminant-function-for-alcoholic-hepatitis/maddrey-mdfs/new"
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
        <option value="non-severe-alcoholic-hepatitis">Non-Severe (mDF &lt; 32)</option>
        <option value="severe-alcoholic-hepatitis">
          Severe Alcoholic Hepatitis (mDF &gt;= 32)
        </option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Maddrey mDF clinician dashboard"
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
