<script lang="ts">
  // The app root is a welcome page: it explains the work and offers prominent
  // links to the two working surfaces — the request form and the laboratory vetting dashboard. The collection routes hold the functionality.
  const plural = 'medical-haematopoietic-stem-cell-transplant-patients-donors-hla-typing-requests';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">
    Haematopoietic Stem Cell Transplant Patients/Donors HLA Typing Request
  </h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/medical-haematopoietic-stem-cell-transplant-patients-donors-hla-typing-request/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new request</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Open the step-by-step request form. One continuous single-page wizard that grades the
        request and flags safety issues on submit.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form →</span>
    </a>
    <a
      href="/medical-haematopoietic-stem-cell-transplant-patients-donors-hla-typing-request/{plural}"
      class="group rounded-lg border border-base-300 bg-base-100 p-6 text-base-content shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Vetting dashboard</h2>
      <p class="mt-2 text-sm text-base-content/70">
        Browse incoming requests with their computed appropriateness, identity safety, triage tier,
        and recommendation, and filter by triage and recommendation.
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
          Capture a structured HLA typing request for a haematopoietic stem cell transplant
          recipient or a potential donor — person sampled, referrer and report destination, clinical
          details, linked recipient, urgency, consent, and sample collection — and produce a graded
          vetting report with the four-axis grade, overall recommendation, the tubes and volumes the
          role needs, and safety flags, to support the receiving laboratory.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Specification</dt>
        <dd class="mt-1 text-base-content/70">
          Spec-driven: the living domain spec defines the data model, the four-axis grading engine,
          and the safety flags. The same engine grades both the form and the dashboard.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Documentation</dt>
        <dd class="mt-1 text-base-content/70">
          Anchored on laboratory standards: the European Federation for Immunogenetics (EFI) and the
          British Society for Histocompatibility and Immunogenetics (BSHI) guidance. No published
          score exists for test-selection appropriateness, so the 1-9 scale is a local convention.
          Turnaround targets and tube volumes are local policy, set in configuration.
        </dd>
      </div>
    </dl>
  </section>
</main>
