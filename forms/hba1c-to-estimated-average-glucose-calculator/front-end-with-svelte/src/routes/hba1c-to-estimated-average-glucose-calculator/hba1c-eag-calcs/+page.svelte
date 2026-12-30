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
    goto(`/hba1c-to-estimated-average-glucose-calculator/hba1c-eag-calcs/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">HbA1c &amp; eAG clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Converts IFCC HbA1c (mmol/mol) to DCCT (%) and ADAG Estimated Average Glucose (mmol/L &amp;
        mg/dL) with NICE/ADA diagnostic cutoffs and RBC-turnover reliability guard.
      </p>
    </div>
    <a
      href="/hba1c-to-estimated-average-glucose-calculator/hba1c-eag-calcs/new"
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
        <option value="normal-glycaemia">Normal (&lt;42 mmol/mol / &lt;6.0%)</option>
        <option value="non-diabetic-hyperglycaemia">Prediabetes (42–47 mmol/mol)</option>
        <option value="diabetes-range">Diabetes Range (48–74 mmol/mol)</option>
        <option value="markedly-elevated-diabetes">Markedly Elevated (&gt;=75 mmol/mol)</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="HbA1c &amp; eAG clinician dashboard"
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
