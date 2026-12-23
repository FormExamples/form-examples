<script lang="ts">
  // The app root is a welcome page: it explains the work and offers prominent
  // links to the two working surfaces — the assessment form and the clinician
  // dashboard.
  const plural = 'quick-sequential-organ-failure-assessments';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">
    Quick Sequential Organ Failure Assessment (qSOFA)
  </h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/quick-sequential-organ-failure-assessment/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new assessment</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Open the step-by-step qSOFA screen. One continuous single-page wizard that scores the
        patient as you complete it.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form →</span>
    </a>
    <a
      href="/quick-sequential-organ-failure-assessment/{plural}"
      class="group rounded-lg border border-base-300 bg-base-100 p-6 text-base-content shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Clinician dashboard</h2>
      <p class="mt-2 text-sm text-base-content/70">
        Browse assessed patients with their computed qSOFA score and risk band, and filter by care
        setting and escalation.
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
          Capture the three qSOFA criteria — respiratory rate &ge; 22/min, altered mentation (GCS
          &lt; 15), and systolic blood pressure &le; 100 mmHg, each scoring 1 point — and produce a
          graded report — score 0-3, risk band, and flagged issues — to support timely sepsis
          escalation.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Specification</dt>
        <dd class="mt-1 text-base-content/70">
          Spec-driven: the living domain spec defines the data model, the additive scoring engine,
          and the flag rules. The same engine grades both the form and the dashboard.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Documentation</dt>
        <dd class="mt-1 text-base-content/70">
          Drawn from the Sepsis-3 consensus definitions (Singer et al., JAMA 2016; Seymour et al.,
          JAMA 2016) and NICE NG51. A screening prompt, not a diagnosis.
        </dd>
      </div>
    </dl>
  </section>
</main>
