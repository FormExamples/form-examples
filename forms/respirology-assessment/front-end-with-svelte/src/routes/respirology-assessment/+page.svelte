<script lang="ts">
  // The app root is a welcome page: it explains the work and offers prominent
  // links to the two working surfaces — the assessment form and the clinician
  // dashboard. The collection routes (`/respirology-assessments` and
  // `/respirology-assessments/new`) hold the actual functionality.
  const plural = 'respirology-assessments';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">Respirology Assessment</h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/respirology-assessment/{plural}/new"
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
      href="/respirology-assessment/{plural}"
      class="group rounded-lg border border-base-300 bg-base-100 p-6 text-base-content shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Clinician dashboard</h2>
      <p class="mt-2 text-sm text-base-content/70">
        Browse assessed patients with their recorded MRC dyspnoea grade and flags, and filter by
        grade and oxygen therapy.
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
          Capture a structured respiratory profile — demographics, chief complaint, dyspnoea, cough,
          respiratory history, pulmonary function, medications, allergies, smoking and exposures,
          and sleep and functional status — and produce a graded report — the MRC dyspnoea grade, as
          recorded, and flagged issues — to support respirology review.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Specification</dt>
        <dd class="mt-1 text-base-content/70">
          Spec-driven: the living domain spec defines the data model, the MRC grade, and the flag
          rules. The same engine grades both the form and the dashboard.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Documentation</dt>
        <dd class="mt-1 text-base-content/70">
          Uses the Medical Research Council (MRC) Dyspnoea Scale to grade breathlessness from 1
          (breathless only on strenuous exercise) to 5 (too breathless to leave the house).
        </dd>
      </div>
    </dl>
  </section>
</main>
