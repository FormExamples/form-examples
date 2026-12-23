<script lang="ts">
  // The app root is a welcome page: it explains the work and offers prominent
  // links to the two working surfaces — the screening form and the clinician
  // dashboard.
  const plural = 'newborn-blood-spot-screenings';
</script>

<main class="mx-16 px-4 py-12">
  <h1 class="mb-6 text-2xl font-bold text-base-content">Newborn Blood Spot Screening</h1>
  <div class="grid gap-4 sm:grid-cols-2">
    <a
      href="/newborn-blood-spot-screening/{plural}/new"
      class="group rounded-lg border border-primary bg-primary p-6 text-primary-content shadow-sm transition hover:opacity-90"
    >
      <h2 class="text-lg font-semibold">Start a new screening</h2>
      <p class="mt-2 text-sm text-primary-content/80">
        Open the step-by-step blood spot record. One continuous single-page wizard that classifies
        the screening outcome as you complete it.
      </p>
      <span class="mt-4 inline-block text-sm font-semibold">Open the form →</span>
    </a>
    <a
      href="/newborn-blood-spot-screening/{plural}"
      class="group rounded-lg border border-base-300 bg-base-100 p-6 text-base-content shadow-sm transition hover:border-primary hover:shadow"
    >
      <h2 class="text-lg font-semibold">Clinician dashboard</h2>
      <p class="mt-2 text-sm text-base-content/70">
        Browse screened babies with their computed screening outcome, referral status, and referral
        and flag counts, and filter by outcome and referral status.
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
          Capture the sample event and its quality, eligibility and consent, and a per-condition
          result for the nine screened conditions (SCD, CF, CHT, PKU, MCADD, MSUD, IVA, GA1, and
          HCU), and produce a graded report — an overall screening outcome, referral status, urgent
          referrals, and flagged issues — to support timely newborn screening and referral.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Specification</dt>
        <dd class="mt-1 text-base-content/70">
          Spec-driven: the living domain spec defines the data model, the per-condition
          classification engine, and the flag rules. The same engine grades both the form and the
          dashboard.
        </dd>
      </div>
      <div>
        <dt class="font-semibold text-base-content">Documentation</dt>
        <dd class="mt-1 text-base-content/70">
          Drawn from the NHS Newborn Blood Spot Screening Programme handbook and standards. A
          screening prompt, not a diagnosis: a suspected screen identifies a baby who needs urgent
          diagnostic assessment.
        </dd>
      </div>
    </dl>
  </section>
</main>
