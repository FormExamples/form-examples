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
  import { classificationLabel, careSettingLabel, formatCalcium } from '#lib/engine/utils.js';

  let settingFilter = $state('');
  let classificationFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (settingFilter === '' || r.careSetting === settingFilter) &&
        (classificationFilter === '' || (r.classification || 'incomplete') === classificationFilter)
    )
  );

  // SVAR DataGrid columns. Corrected calcium, classification, and the severe
  // flag render through the shared engine output so the dashboard and report
  // stay aligned.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Assessment' },
    {
      id: 'patientIdentifier',
      header: 'Patient ID',
      sortable: true
    },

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
      id: 'careSetting',
      header: 'Setting',
      sortable: true,
      format: fmt((v: string) => careSettingLabel(v as never) || '—')
    },
    {
      id: 'correctedCalcium',
      header: 'Corrected',
      sortable: true,
      format: fmt((v: number | null) => formatCalcium(v))
    },
    {
      id: 'classification',
      header: 'Classification',
      sortable: true,
      emptyValue: 'Incomplete',
      format: fmt((v: string) => classificationLabel(v as never))
    },
    {
      id: 'severeFlag',
      header: 'Severe',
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
    goto(`/corrected-calcium-calculator/corrected-calcium-calculators/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Corrected calcium dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        Corrected calcium and classification for assessed patients, computed by the shared engine.
        Select a row to open the assessment.
      </p>
    </div>
    <a
      href="/corrected-calcium-calculator/corrected-calcium-calculators/new"
      class="button"
      data-variant="primary"
    >
      New calculation
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Care setting</span>
      <select class="select inline-block w-auto" bind:value={settingFilter}>
        <option value="">All</option>
        <option value="general-practice">General practice</option>
        <option value="ward">Ward</option>
        <option value="emergency-department">Emergency department</option>
        <option value="outpatient">Outpatient</option>
        <option value="laboratory">Laboratory</option>
        <option value="other">Other</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Classification</span>
      <select class="select inline-block w-auto" bind:value={classificationFilter}>
        <option value="">All</option>
        <option value="hypocalcaemia">Hypocalcaemia</option>
        <option value="normal">Normal</option>
        <option value="hypercalcaemia">Hypercalcaemia</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Corrected calcium dashboard"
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
