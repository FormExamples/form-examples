<script lang="ts">
  const plural = 'bisap-scores';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">
    BISAP Score for Acute Pancreatitis Mortality
  </h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/bisap-score-for-pancreatitis-mortality/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new assessment</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Bedside Index for Severity in Acute Pancreatitis (0–5) within first 24 hours: BUN, Impaired
        mental status, SIRS, Age &gt;60, Pleural effusion.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form &rarr;</span>
    </a>
    <a
      href="/bisap-score-for-pancreatitis-mortality/{plural}"
      class="group rounded-lg border border-base-300 bg-base-100 p-6 text-base-content shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Clinician dashboard</h2>
      <p class="mt-2 text-sm text-base-content/70">
        Review scored assessments, filter by band, and open individual records.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold text-primary">
        Open the dashboard &rarr;
      </span>
    </a>
  </div>
</main>
