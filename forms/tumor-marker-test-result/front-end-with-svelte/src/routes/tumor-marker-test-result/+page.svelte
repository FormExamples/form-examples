<script lang="ts">
  // The app root is a welcome page: it explains the work and offers prominent
  // links to the two working surfaces — the report wizard and the reports
  // dashboard.
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">Tumor Marker Test Result</h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/tumor-marker-test-result/report"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">New report</h2>
      <p class="mt-2 text-sm text-white/80">
        Work through the seven-section wizard: specimen and context, measured values, trend,
        findings, impression, and sign-off.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form →</span>
    </a>
    <a
      href="/tumor-marker-test-result/reports"
      class="group rounded-lg border border-gray-200 bg-white p-6 text-gray-900 shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Reports dashboard</h2>
      <p class="mt-2 text-sm text-gray-600">
        Browse graded tumour-marker reports, filterable by result classification and by follow-up
        urgency.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold text-primary">Open the dashboard →</span>
    </a>
  </div>

  <section class="mt-12">
    <h2 class="text-lg font-semibold text-gray-900">About this work</h2>
    <dl class="mt-4 space-y-4 text-sm">
      <div>
        <dt class="font-semibold text-gray-900">Purpose</dt>
        <dd class="mt-1 text-gray-600">
          Capturing measured marker values and their trend alongside a structured interpretation
          gives laboratory-medicine and oncology teams a consistent, complete record of what a
          result means — tumour markers are poor screening tests, so every result is interpreted in
          clinical context rather than in isolation — and flags a markedly elevated value or a
          rising trend on treatment, or a very high AFP or beta-hCG suggesting a germ-cell tumour,
          for urgent oncology review.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-gray-900">Specification</dt>
        <dd class="mt-1 text-gray-600">
          This form is spec-driven: the living domain spec defines the data model, the four-axis
          grading engine, and the flag rules, and the same engine grades both the report wizard and
          the reports dashboard.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-gray-900">Documentation</dt>
        <dd class="mt-1 text-gray-600">
          Aligned with ACB / ACBI tumour-marker guidelines, NICE CG122 (ovarian cancer, CA125) and
          NICE NG12 (suspected cancer referral), and the ASCO clinical practice guideline on serum
          tumour markers for germ-cell tumours (AFP, beta-hCG, LDH).
        </dd>
      </div>
    </dl>
  </section>
</main>
