<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateQsofaGrade } from '#lib/engine/qsofa-grader.js';
  import { totalLabel, gradedBandLabel, riskBandColor } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const n = assessment.data.note;
  const grade = $derived(calculateQsofaGrade(assessment.data));
</script>

<Fieldset legend="Step 6 of 6 — Summary and score">
  <p class="hint">
    Live qSOFA total and a free-text clinical note. Submit to generate the full report.
  </p>

  <Field label="Live qSOFA score">
    <span class="inline-flex items-center gap-3">
      <strong class="text-lg text-base-content">
        {totalLabel(grade.qsofaScore, grade.complete)} of 3
      </strong>
      <span
        class="inline-block rounded-full border px-3 py-1 text-sm font-bold {riskBandColor(
          grade.riskBand
        )}"
      >
        {gradedBandLabel(grade.riskBand, grade.complete)}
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
