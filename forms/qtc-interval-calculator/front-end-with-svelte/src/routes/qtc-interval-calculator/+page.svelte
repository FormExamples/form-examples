<script lang="ts">
  const plural = 'qtc-calculations';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">
    QTc Interval Calculator (Fridericia &amp; Bazett)
  </h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/qtc-interval-calculator/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new assessment</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Rate-corrected QT interval calculator (Fridericia primary, Bazett reported) with
        sex-specific prolongation and torsades de pointes (&gt;=500 ms) safety alerts.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form &rarr;</span>
    </a>
    <a
      href="/qtc-interval-calculator/{plural}"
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
