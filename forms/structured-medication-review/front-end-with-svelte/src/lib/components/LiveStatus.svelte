<script lang="ts">
  // Live status readout — mirrors the HTML front-end's `renderLiveSummary`.
  // Runs the shared engine over the current store data and shows the derived
  // burden band, review status, and counts, updating as the medicine list grows.
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateSmrGrade } from '#lib/engine/structured-medication-review-grader.js';
  import {
    reviewStatusLabel,
    reviewStatusColor,
    burdenBandDisplay,
    burdenBandColor,
    polypharmacyBandLabel,
    anticholinergicBandLabel
  } from '#lib/engine/utils.js';
  import Badge from '#lib/components/ui/Badge.svelte';

  const g = $derived(calculateSmrGrade(assessment.data));
</script>

<div class="rounded-lg border border-base-300 bg-base-200 p-4 text-sm">
  <div class="mb-2 flex flex-wrap items-center gap-2">
    <span class="font-medium text-base-content/80">Live burden and status</span>
    <Badge label={burdenBandDisplay(g)} colorClass={burdenBandColor(g.burdenBand)} />
    <Badge
      label={reviewStatusLabel(g.reviewStatus)}
      colorClass={reviewStatusColor(g.reviewStatus)}
    />
  </div>
  <ul class="space-y-1 text-base-content/70">
    <li>
      <strong>{g.medicineCount}</strong> medicine(s), <strong>{g.regularMedicineCount}</strong>
      regular — {polypharmacyBandLabel(g.polypharmacyBand)}
    </li>
    <li>
      Anticholinergic burden
      <strong
        class={{
          'text-error': g.anticholinergicBand === 'significant',
          'text-success': g.anticholinergicBand === 'low'
        }}
      >
        {g.anticholinergicBurdenScore}
      </strong>
      — {anticholinergicBandLabel(g.anticholinergicBand)}
    </li>
    <li>
      <strong>{g.stopFlags.length}</strong> STOPP, <strong>{g.startFlags.length}</strong> START criterion
      / criteria
    </li>
  </ul>
</div>
