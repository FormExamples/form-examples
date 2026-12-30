<script lang="ts">
  const plural = 'pack-years-lungs';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">
    Smoking Pack-Years &amp; Lung Cancer Screening Eligibility Calculator
  </h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/pack-years-smoking-and-lung-screening-calculator/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new assessment</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Calculates cumulative smoking pack-years ((cigarettes/day ÷ 20) × years) and screens for
        USPSTF 2021 / NHS low-dose CT lung cancer screening eligibility.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form &rarr;</span>
    </a>
    <a
      href="/pack-years-smoking-and-lung-screening-calculator/{plural}"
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
