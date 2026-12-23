<script lang="ts">
  // The app root is a welcome page: it explains the work and offers prominent
  // links to the two working surfaces — the assessment form and the clinician
  // dashboard. The collection routes (`/cardiology-assessments` and
  // `/cardiology-assessments/new`) hold the actual functionality.
  const plural = 'cardiology-assessments';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">Cardiology Assessment</h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/cardiology-assessment/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new assessment</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Open the step-by-step assessment form. One continuous single-page wizard that grades the
        patient as you complete it.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form →</span>
    </a>
    <a
      href="/cardiology-assessment/{plural}"
      class="group rounded-lg border border-base-300 bg-base-100 p-6 text-base-content shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Clinician dashboard</h2>
      <p class="mt-2 text-sm text-base-content/70">
        Browse assessed patients with their computed CCS / NYHA classes and overall risk level, and
        filter by risk and angina class.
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
          Capture a structured cardiac profile and produce a graded report — CCS angina class, NYHA
          heart-failure class, overall risk, and flagged issues — to support cardiology review.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Specification</dt>
        <dd class="mt-1 text-base-content/70">
          Spec-driven: the living domain spec defines the data model, the CCS / NYHA grading engine,
          and the flag rules. The same engine grades both the form and the dashboard.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Documentation</dt>
        <dd class="mt-1 text-base-content/70">
          Uses the Canadian Cardiovascular Society (CCS) angina grading and the New York Heart
          Association (NYHA) functional classification.
        </dd>
      </div>
    </dl>
  </section>
</main>
