<script lang="ts">
  const plural = 'iv-infusion-rates';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">
    IV Infusion Pump Rate (mL/hr) &amp; mcg/kg/min Calculator
  </h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/iv-infusion-drip-rate-and-mcg-kg-min-calculator/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new assessment</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Converts weight-based continuous infusion doses (mcg/kg/min) and syringe/bag concentration
        (mg in mL) into exact smart-pump mL/hr rates with ISMP double-check guards.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form &rarr;</span>
    </a>
    <a
      href="/iv-infusion-drip-rate-and-mcg-kg-min-calculator/{plural}"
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
