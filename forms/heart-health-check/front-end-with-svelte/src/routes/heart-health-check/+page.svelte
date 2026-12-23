<script lang="ts">
  // The app root is a welcome page: it explains the work and offers prominent
  // links to the two working surfaces — the assessment form and the clinician
  // dashboard. The collection routes (`/heart-health-checks` and
  // `/heart-health-checks/new`) hold the actual functionality.
  const plural = 'heart-health-checks';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">Heart Health Check</h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/heart-health-check/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new check</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Open the step-by-step assessment form. One continuous single-page wizard that records the
        risk factors and lists findings and flags when you submit.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form →</span>
    </a>
    <a
      href="/heart-health-check/{plural}"
      class="group rounded-lg border border-base-300 bg-base-100 p-6 text-base-content shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Clinician dashboard</h2>
      <p class="mt-2 text-sm text-base-content/70">
        Browse assessed patients with their QRISK3 input status and flags, and filter by input
        status and sex.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold text-primary">Open the dashboard →</span>
    </a>
  </div>

  <section class="mt-12">
    <h2 class="text-lg font-semibold text-base-content">About this work</h2>
    <dl class="mt-4 space-y-4 text-sm">
      <div>
        <dt class="font-semibold text-base-content">Purpose</dt>
        <dd class="mt-1 text-base-content/70">
          Capture a structured cardiovascular profile — demographics and ethnicity, blood pressure,
          cholesterol, medical conditions, family history, smoking and alcohol, physical activity
          and diet, and body measurements — and produce a report of findings, flagged issues, and
          any QRISK3 inputs still needed, to support clinician review.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Specification</dt>
        <dd class="mt-1 text-base-content/70">
          Spec-driven: the living domain spec defines the data model, the QRISK3 input check, the
          HHC findings, and the clinical flag rules. The same engine serves both the form and the
          dashboard.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Documentation</dt>
        <dd class="mt-1 text-base-content/70">
          This form does not calculate a 10-year cardiovascular risk or a heart age. The QRISK3
          calculator is at <a class="underline" href="https://qrisk.org">https://qrisk.org</a>.
        </dd>
      </div>
    </dl>
  </section>
</main>
