<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateWaterlowGrade } from '#lib/engine/waterlow-grader.js';
  import {
    riskBandLabel,
    riskBandColor,
    preventionActionLabel,
    scoreLabel
  } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const n = assessment.data.note;
  const grade = $derived(calculateWaterlowGrade(assessment.data));
</script>

<Fieldset legend="Step 5 of 5 — Summary and score">
  <p class="hint">
    Live Waterlow total, risk band, recommended prevention, and a free-text clinical note. Submit to
    generate the full report.
  </p>

  <Field label="Live Waterlow score">
    <span class="inline-flex flex-wrap items-center gap-3">
      <strong class="text-lg text-base-content">{scoreLabel(grade)}</strong>
      <span
        class="inline-block rounded-full border px-3 py-1 text-sm font-bold {riskBandColor(
          grade.riskBand
        )}"
      >
        {riskBandLabel(grade.riskBand, grade.provisional)}
      </span>
    </span>
  </Field>

  <Field label="Recommended prevention">
    <p class="text-sm text-base-content/80">{preventionActionLabel(grade.riskBand)}</p>
  </Field>

  <Field label="Clinical note" inputId="note-clinicalNote">
    <TextAreaInput
      autoResize
      id="note-clinicalNote"
      label="Clinical note"
      rows={4}
      placeholder="Free-text clinical note: support surface, repositioning schedule, skin care, and any escalation already actioned."
      bind:value={n.clinicalNote}
    />
  </Field>
</Fieldset>
