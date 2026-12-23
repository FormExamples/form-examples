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
  import {
    goldStageLabel,
    abcdGroupLabel,
    goldGroupLabel,
    goldResultLabel
  } from '#lib/engine/utils.js';

  let stageFilter = $state('');
  let groupFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) =>
        (stageFilter === '' || String(r.goldStage ?? r.goldStatus) === stageFilter) &&
        (groupFilter === '' || (r.abcdGroup || r.goldStatus) === groupFilter)
    )
  );

  const roman = ['I', 'II', 'III', 'IV'];

  // SVAR DataGrid columns. The GOLD stage and ABCD group render through the
  // shared engine output so the dashboard and report stay aligned.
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
      id: 'goldStage',
      header: 'GOLD stage',
      sortable: true,
      format: (value, row) =>
        value ? `GOLD ${roman[Number(value) - 1]}` : goldResultLabel(String(row.goldStatus), null)
    },
    {
      id: 'abcdGroup',
      header: 'A/B/E group',
      sortable: true,
      format: (value, row) =>
        value ? `Group ${value}` : goldGroupLabel(String(row.goldStatus), '')
    },
    {
      id: 'fev1Predicted',
      header: 'FEV1 % pred.',
      sortable: true,
      format: fmt((v: number | null) => (v != null ? `${v}%` : '—'))
    },

    {
      id: 'smokerFlag',
      header: 'Smoker',
      format: fmt((v: boolean) => (v ? 'Yes' : 'No'))
    },

    {
      id: 'oxygenFlag',
      header: 'O₂ therapy',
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
    goto(`/pulmonology-assessment/pulmonology-assessments/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Pulmonology clinician dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        GOLD stage and A/B/E group for assessed patients, computed by the shared engine. Select a
        row to open the assessment.
      </p>
    </div>
    <a
      href="/pulmonology-assessment/pulmonology-assessments/new"
      class="button"
      data-variant="primary"
    >
      New assessment
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">GOLD stage</span>
      <select class="select inline-block w-auto" bind:value={stageFilter}>
        <option value="">All</option>
        <option value="1">{goldStageLabel(1)}</option>
        <option value="2">{goldStageLabel(2)}</option>
        <option value="3">{goldStageLabel(3)}</option>
        <option value="4">{goldStageLabel(4)}</option>
        <option value="not-copd">{goldResultLabel('not-copd', null)}</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </label>
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">A/B/E group</span>
      <select class="select inline-block w-auto" bind:value={groupFilter}>
        <option value="">All</option>
        <option value="A">{abcdGroupLabel('A')}</option>
        <option value="B">{abcdGroupLabel('B')}</option>
        <option value="E">{abcdGroupLabel('E')}</option>
        <option value="not-copd">Not applicable</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Pulmonology clinician dashboard"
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
