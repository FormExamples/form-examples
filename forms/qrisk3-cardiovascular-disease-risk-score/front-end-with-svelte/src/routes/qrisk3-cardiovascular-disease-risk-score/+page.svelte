<script lang="ts">
  // The app root is a welcome page: it explains the work and offers prominent
  // links to the two working surfaces — the assessment form and the clinician
  // dashboard.
  const plural = 'qrisk3-cardiovascular-disease-risk-scores';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">
    QRISK3 Cardiovascular Disease Risk Score
  </h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/qrisk3-cardiovascular-disease-risk-score/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new assessment</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Record the QRISK3 inputs in one continuous single-page wizard that checks eligibility and
        shows what is missing.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form →</span>
    </a>
    <a
      href="/qrisk3-cardiovascular-disease-risk-score/{plural}"
      class="group rounded-lg border border-base-300 bg-base-100 p-6 text-base-content shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Clinician dashboard</h2>
      <p class="mt-2 text-sm text-base-content/70">
        Browse recorded patients, and filter by care setting and input status.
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
          Capture the QRISK3 inputs — demographic, lifestyle, comorbidity, and measurement — with
          flags for ineligible patients, missing items, and severe hypertension. The form does not
          calculate the QRISK3 percentage; the calculator is at
          <a class="underline" href="https://qrisk.org">https://qrisk.org</a>.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Specification</dt>
        <dd class="mt-1 text-base-content/70">
          Spec-driven: the living domain spec defines the data model, the eligibility and
          completeness checks, and the flag rules. The same engine serves both the form and the
          dashboard.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Documentation</dt>
        <dd class="mt-1 text-base-content/70">
          Drawn from QRISK3 (Hippisley-Cox et al., BMJ 2017) and NICE NG238.
        </dd>
      </div>
    </dl>
  </section>
</main>
