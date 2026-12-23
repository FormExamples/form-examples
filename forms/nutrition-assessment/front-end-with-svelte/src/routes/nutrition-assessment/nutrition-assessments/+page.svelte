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
  import { mustRiskLabel, severityLabel } from '#lib/engine/utils.js';

  let riskFilter = $state('');
  let severityFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (riskFilter === '' || r.mustRisk === riskFilter) &&
        (severityFilter === '' || r.severity === severityFilter)
    )
  );

  // SVAR DataGrid columns. MUST score, risk band, and severity render through
  // the shared engine output so the dashboard and report stay aligned.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Assessment' },
    {
      id: 'patientName',
      header: 'Patient',
      sortable: true
    },

    {
      id: 'assessedDate',
      header: 'Assessed',
      sortable: true
    },

    {
      id: 'mustScore',
      header: 'MUST score',
      sortable: true,
      format: (v: unknown) => (typeof v === 'number' ? `${v} / 6` : 'Incomplete')
    },
    {
      id: 'mustRisk',
      header: 'MUST risk',
      sortable: true,
      format: (v: unknown) => mustRiskLabel(String(v ?? '') as never)
    },
    {
      id: 'severity',
      header: 'Severity',
      sortable: true,
      format: (v: unknown) => severityLabel(String(v ?? '') as never)
    },

    {
      id: 'bmi',
      header: 'BMI',
      sortable: true,
      format: fmt((v: number | null) => (v == null ? '—' : String(v)))
    },

    {
      id: 'swallowingFlag',
      header: 'Swallowing',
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
    goto(`/nutrition-assessment/nutrition-assessments/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Nutrition clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        MUST score, malnutrition risk, and overall severity for assessed patients, computed by the
        shared engine. Select a row to open the assessment.
      </p>
    </div>
    <a href="/nutrition-assessment/nutrition-assessments/new" class="button" data-variant="primary">
      New assessment
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">MUST risk</span>
      <select class="select inline-block w-auto" bind:value={riskFilter}>
        <option value="">All</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Severity</span>
      <select class="select inline-block w-auto" bind:value={severityFilter}>
        <option value="">All</option>
        <option value="low">Well-Nourished</option>
        <option value="moderate">At Risk</option>
        <option value="high">Malnourished</option>
        <option value="critical">Severe</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Nutrition clinician dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} patients</p>
</main>
