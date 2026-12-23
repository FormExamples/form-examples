<script lang="ts">
  // The app root is a welcome page: it explains the work and offers prominent
  // links to the two working surfaces — the care-plan wizard and the clinician
  // dashboard.
  const plural = 'nursing-care-plans';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">Nursing Care Plan</h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/nursing-care-plan/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new care plan</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Open the step-by-step wizard. One continuous single-page form with repeating editors for
        problems, and nested editors for each problem's goals and interventions.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form →</span>
    </a>
    <a
      href="/nursing-care-plan/{plural}"
      class="group rounded-lg border border-base-300 bg-base-100 p-6 text-base-content shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Clinician dashboard</h2>
      <p class="mt-2 text-sm text-base-content/70">
        Browse care plans with their computed status, completeness percent, problem count, and
        flagged-issue count, and filter by care setting and status.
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
          Document the plan of care and produce a graded report &mdash; care-plan status,
          completeness percent, per-problem classes, and flagged issues &mdash; suitable for the
          nursing notes and handover.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Specification</dt>
        <dd class="mt-1 text-base-content/70">
          Spec-driven: the living domain spec defines the relational data model (plan, problems,
          goals, interventions), the completeness engine, and the flag rules. The same engine grades
          both the form and the dashboard.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Documentation</dt>
        <dd class="mt-1 text-base-content/70">
          Grounded in the Roper&ndash;Logan&ndash;Tierney model, the NMC Code, and RCN
          record-keeping guidance. It records that specialist risk assessments (falls, pressure
          ulcer, VTE, MUST) were done and their outcome; it does not replace them.
        </dd>
      </div>
    </dl>
  </section>
</main>
