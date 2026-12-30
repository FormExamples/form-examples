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
    goto(`/paediatric-schwartz-egfr-calculator/schwartz-paed-egfrs/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">
        Schwartz Paediatric eGFR clinician dashboard
      </h1>
      <p class="mt-1 text-sm text-base-content/70">
        Estimates paediatric glomerular filtration rate (mL/min/1.73m²) for ages 1–16 years using
        the IDMS-traceable Bedside Schwartz Equation (36.5 × Height_cm / SCr_µmol/L).
      </p>
    </div>
    <a
      href="/paediatric-schwartz-egfr-calculator/schwartz-paed-egfrs/new"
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
        <option value="kdigo-g1-normal-paediatric">G1 Normal (&gt;=90)</option>
        <option value="kdigo-g2-mildly-decreased">G2 Mildly Decreased (60–89)</option>
        <option value="kdigo-g3-moderate-ckd">G3 Moderate CKD (30–59)</option>
        <option value="kdigo-g4-g5-severe-ckd">G4–G5 Severe CKD (&lt;30)</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Schwartz Paediatric eGFR clinician dashboard"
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
