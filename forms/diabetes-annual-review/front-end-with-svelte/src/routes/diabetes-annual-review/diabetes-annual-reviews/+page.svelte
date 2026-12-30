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
    goto(`/diabetes-annual-review/diabetes-annual-reviews/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Diabetes Review clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Structured NHS 8-care-process diabetes annual review covering HbA1c, hypoglycaemia, BP,
        renal uACR/eGFR, foot risk, eye screening, and lipid management.
      </p>
    </div>
    <a
      href="/diabetes-annual-review/diabetes-annual-reviews/new"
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
        <option value="on-target">On Target</option>
        <option value="needs-intensification">Needs Intensification</option>
        <option value="high-risk-urgent-review">High Risk — Urgent Review</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Diabetes Review clinician dashboard"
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
