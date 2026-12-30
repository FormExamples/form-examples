<script lang="ts">
  const plural = 'neonate-wt-losses';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">
    Newborn Postnatal Weight-Loss Percentage Calculator
  </h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/neonate-weight-loss-percentage-calculator/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new assessment</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Calculates neonatal percentage weight loss from birth weight with NICE NG75 feeding-review
        (&gt;=7%), urgent hypernatraemic-dehydration (&gt;=10%), and critical (&gt;=12%) thresholds.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form &rarr;</span>
    </a>
    <a
      href="/neonate-weight-loss-percentage-calculator/{plural}"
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
