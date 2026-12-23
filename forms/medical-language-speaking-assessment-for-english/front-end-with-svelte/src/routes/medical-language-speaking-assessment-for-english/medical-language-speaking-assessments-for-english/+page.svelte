<script lang="ts">
  import { goto } from '$app/navigation';
  import DataGrid, {
    type DataGridColumn,
    type DataGridRow
  } from '@lilydesignsystem/svelte-data-grid';

  import { sampleAssessmentRows } from '#lib/data/sample-reports.js';

  let gradeFilter = $state('');

  const rows = $derived(
    sampleAssessmentRows.filter(
      (r) => gradeFilter === '' || r.grade === (gradeFilter === 'incomplete' ? '' : gradeFilter)
    )
  );

  // The grade and score come from the shared engine, so the dashboard and the
  // report agree.
  const columns: DataGridColumn[] = [
    { id: 'id', header: 'Assessment' },
    { id: 'candidateName', header: 'Candidate', sortable: true },
    { id: 'testDate', header: 'Tested', sortable: true },
    { id: 'examinerName', header: 'Examiner', sortable: true },

    {
      id: 'gradeText',
      header: 'OET grade',
      sortable: true
    },
    { id: 'score', header: 'Score / 500', sortable: true },
    { id: 'flagCount', header: 'Flags', sortable: true }
  ];

  let sort = $state<{ columnId: string; direction: 'ascending' | 'descending' | 'none' }>({
    columnId: 'candidateName',
    direction: 'ascending'
  });

  // Open a record when its row is activated (click, or Enter on a cell).
  function open(_row: DataGridRow, id: string) {
    goto(
      `/medical-language-speaking-assessment-for-english/medical-language-speaking-assessments-for-english/${id}`
    );
  }
</script>

<main class="mx-16 px-4 py-6">
  <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold text-base-content">Speaking assessment dashboard</h1>
      <p class="mt-1 text-sm text-base-content/70">
        OET Medicine speaking sub-test results — letter grade and 0-500 score for assessed
        candidates, computed by the shared engine. Select a row to open the assessment.
      </p>
    </div>
    <a
      href="/medical-language-speaking-assessment-for-english/medical-language-speaking-assessments-for-english/new"
      class="button"
      data-variant="primary"
    >
      New assessment
    </a>
  </div>

  <div class="mb-4 flex flex-wrap gap-4">
    <label class="text-sm">
      <span class="mr-2 font-medium text-base-content/80">OET grade</span>
      <select class="select inline-block w-auto" bind:value={gradeFilter}>
        <option value="">All</option>
        <option value="A">Grade A</option>
        <option value="B">Grade B</option>
        <option value="C+">Grade C+</option>
        <option value="C">Grade C</option>
        <option value="D">Grade D</option>
        <option value="E">Grade E</option>
        <option value="incomplete">Incomplete</option>
      </select>
    </label>
  </div>

  <DataGrid
    label="Speaking assessment dashboard"
    {columns}
    rows={rows.map((row) => ({ ...row }))}
    rowId={(row) => String(row.id)}
    bind:sort
    emptyValue="—"
    onRowActivate={open}
    messages={{ sortAnnouncement: (header, direction) => `${header} sorted ${direction}` }}
  />

  <p class="mt-4 text-sm text-base-content/60">{rows.length} candidates</p>
</main>
