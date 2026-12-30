<script lang="ts">
  import { goto } from '$app/navigation';
  import DataGrid, {
    type DataGridColumn,
    type DataGridRow
  } from '@lilydesignsystem/svelte-data-grid';
  import { sampleReports } from '#lib/data/sample-reports.js';
  import { bandLabel } from '#lib/engine/utils.js';

  let bandFilter = $state('');

  const rows = $derived(
    sampleReports.filter((r) => bandFilter === '' || r.resultClassification === bandFilter)
  );

  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Report' },
    { id: 'patientName', header: 'Patient', sortable: true },
    { id: 'scanType', header: 'Scan Type', sortable: true },
    { id: 'reportedDate', header: 'Reported', sortable: true },
    {
      id: 'resultClassification',
      header: 'Classification',
      sortable: true,
      format: (v: unknown) => bandLabel(String(v ?? ''))
    },
    { id: 'followUpUrgency', header: 'Urgency', sortable: true },
    { id: 'flagCount', header: 'Flags', sortable: true }
  ];

  let sort = $state<{ columnId: string; direction: 'ascending' | 'descending' | 'none' }>({
    columnId: 'patientName',
    direction: 'ascending'
  });

  function open(_row: DataGridRow, id: string) {
    goto(`/pregnancy-ultrasound-test-result/pregnancy-ultrasound-test-results/${id}`);
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">
        Obstetric Ultrasound Result clinician dashboard
      </h1>
      <p class="mt-1 text-sm text-base-content/70">
        Structured obstetric ultrasound report with four-axis grading (classification, severity,
        completeness, follow-up urgency).
      </p>
    </div>
    <a
      href="/pregnancy-ultrasound-test-result/pregnancy-ultrasound-test-results/new"
      class="button"
      data-variant="primary"
    >
      New report
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">Classification</span>
      <select class="select inline-block w-auto" bind:value={bandFilter}>
        <option value="">All</option>
        <option value="normal">Normal</option>
        <option value="abnormal">Abnormal</option>
        <option value="critical">Critical</option>
        <option value="inconclusive">Inconclusive</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Obstetric Ultrasound Result clinician dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} reports</p>
</main>
