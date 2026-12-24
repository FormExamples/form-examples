<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { gradeBhutani } from '#lib/engine/bhutani-grader.js';
  import {
    riskZoneColor,
    riskZoneText,
    percentileBandLabel,
    gestationBandLabel
  } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const n = assessment.data.note;
  const grade = $derived(gradeBhutani(assessment.data));
</script>

<Fieldset legend="Step 5 of 5 — Summary and result">
  <p class="hint">
    Live risk zone, treatment-threshold comparison, and a free-text clinical note. Submit to
    generate the full report.
  </p>

  <Field label="Live risk zone">
    <span class="inline-flex flex-wrap items-center gap-3">
      <span
        class="inline-block rounded-full border px-3 py-1 text-sm font-bold {riskZoneColor(
          grade.riskZone
        )}"
      >
        {riskZoneText(grade)}
      </span>
      <span class="text-sm text-base-content/70">
        {#if grade.riskZone !== null}{percentileBandLabel(grade.percentileBand)} ·{/if}
        gestation {gestationBandLabel(grade.gestationBand)}
      </span>
    </span>
  </Field>

  <Field label="Clinical note" inputId="note-clinicalNote">
    <TextAreaInput
      autoResize
      id="note-clinicalNote"
      label="Clinical note"
      rows={4}
      placeholder="Free-text clinical note: context, decisions, and any escalation already actioned."
      bind:value={n.clinicalNote}
    />
  </Field>
</Fieldset>
