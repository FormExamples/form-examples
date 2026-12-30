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
    goto(`/a-a-oxygen-gradient-and-p-f-ratio-calculator/aa-pf-oxygens/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">
        A-a Gradient &amp; P/F clinician dashboard
      </h1>
      <p class="mt-1 text-sm text-base-content/70">
        Alveolar-arterial O₂ gradient (with age-adjusted normal limit) and Berlin ARDS PaO₂/FiO₂
        ratio calculator for respiratory failure and ICU ventilation.
      </p>
    </div>
    <a
      href="/a-a-oxygen-gradient-and-p-f-ratio-calculator/aa-pf-oxygens/new"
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
        <option value="normal-oxygenation">Normal Oxygenation (P/F &gt;300)</option>
        <option value="mild-hypoxaemia-ards">Mild Hypoxaemia / ARDS (201–300)</option>
        <option value="moderate-hypoxaemia-ards">Moderate Hypoxaemia / ARDS (101–200)</option>
        <option value="severe-hypoxaemia-ards">Severe Hypoxaemia / ARDS (&lt;=100)</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="A-a Gradient &amp; P/F clinician dashboard"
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
