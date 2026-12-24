<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateHasBledGrade } from '#lib/engine/hasbled-grader.js';
  import { bandText, riskBandColor, scoreText } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const n = assessment.data.note;
  const grade = $derived(calculateHasBledGrade(assessment.data));
</script>

<Fieldset legend="Step 9 of 9 — Summary and score">
  <p class="hint">
    Live HAS-BLED total and a free-text clinical note. A score &ge; 3 flags higher bleeding risk —
    not a contraindication to anticoagulation, but a prompt to correct modifiable factors. Submit to
    generate the full report.
  </p>

  <Field label="Live HAS-BLED score">
    <span class="inline-flex items-center gap-3">
      <strong class="text-lg text-base-content">{scoreText(grade)}</strong>
      <span
        class="inline-block rounded-full border px-3 py-1 text-sm font-bold {riskBandColor(
          grade.riskBand
        )}"
      >
        {bandText(grade)}
      </span>
    </span>
  </Field>

  {#if grade.modifiableFactors}
    <Field label="Modifiable factors present">
      <span class="text-sm text-base-content/70">{grade.modifiableFactors}</span>
    </Field>
  {/if}

  <Field label="Clinical note" inputId="note-clinicalNote">
    <TextAreaInput
      autoResize
      id="note-clinicalNote"
      label="Clinical note"
      rows={4}
      placeholder="Free-text clinical note: context, decisions, and any modifiable factors being addressed."
      bind:value={n.clinicalNote}
    />
  </Field>
</Fieldset>
