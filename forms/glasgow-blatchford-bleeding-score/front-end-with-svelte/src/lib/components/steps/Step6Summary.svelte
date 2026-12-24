<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateGbsGrade } from '#lib/engine/gbs-grader.js';
  import { bandText, riskBandColor, scoreText } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const n = assessment.data.note;
  const grade = $derived(calculateGbsGrade(assessment.data));
</script>

<Fieldset legend="Step 6 of 6 — Summary and score">
  <p class="hint">
    Live Glasgow-Blatchford total, derived risk band, and a free-text clinical note. Submit to
    generate the full report.
  </p>

  <Field label="Live Glasgow-Blatchford score">
    <span class="inline-flex flex-wrap items-center gap-3">
      <strong class="text-lg text-base-content">
        {scoreText(grade)}
      </strong>
      <span
        class="inline-block rounded-full border px-3 py-1 text-sm font-bold {riskBandColor(
          grade.riskBand
        )}"
      >
        {bandText(grade)}
      </span>
    </span>
  </Field>

  {#if !grade.complete}
    <p class="hint">
      A Glasgow-Blatchford total is only valid once all eight parameters and the patient's sex have
      been answered. Until then a very low risk result is withheld.
    </p>
  {/if}

  <Field label="Clinical note" inputId="note-clinicalNote">
    <TextAreaInput
      autoResize
      id="note-clinicalNote"
      label="Clinical note"
      rows={4}
      placeholder="Free-text clinical note: resuscitation actioned, endoscopy plan, disposition decision, and any escalation already made."
      bind:value={n.clinicalNote}
    />
  </Field>
</Fieldset>
