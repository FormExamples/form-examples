<script lang="ts">
  // The app root is a welcome page: it explains the work and offers prominent
  // links to the two working surfaces — the report wizard and the reports
  // dashboard.
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">MRI Scan Test Result</h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/mri-scan-test-result/report"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">New report</h2>
      <p class="mt-2 text-sm text-white/80">
        Work through the seven-section wizard to record an MRI examination and its findings, and get
        the computed four-axis interpretation grade and safety flags.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form →</span>
    </a>
    <a
      href="/mri-scan-test-result/reports"
      class="group rounded-lg border border-gray-200 bg-white p-6 text-gray-900 shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Reports dashboard</h2>
      <p class="mt-2 text-sm text-gray-600">
        Browse graded sample reports, filterable by result classification and follow-up urgency,
        with body region, severity, and report-completeness shown per report.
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
          Capturing a structured MRI report — body region, sequences and technique, clinical
          history, narrative and structured findings, lesion measurements, and a
          structured-reporting category such as PI-RADS for prostate or BI-RADS for breast MRI —
          supports consistent cross-sectional-imaging interpretation, timely escalation of critical
          findings such as spinal-cord or cauda-equina compression or acute haemorrhage, and a clear
          audit trail from examination to recommended follow-up.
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
          Aligned to the Royal College of Radiologists' standards for the interpretation and
          reporting of imaging investigations, the ACR reporting and data systems for structured MRI
          reporting (PI-RADS for prostate, BI-RADS for breast), the ACR Appropriateness Criteria,
          and the ACR Manual on MR Safety.
        </dd>
      </div>
    </dl>
  </section>
</main>
