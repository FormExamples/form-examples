<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { calculateAuditcGrade } from '#lib/engine/auditc-grader.js';
  import { riskBandDisplay, riskBandColor, scoreDisplay } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const n = assessment.data.note;
  const grade = $derived(calculateAuditcGrade(assessment.data));
</script>

<Fieldset legend="Step 6 of 6 — Summary and score">
  <p class="hint">
    Live AUDIT-C total and a free-text clinical note. Submit to generate the full report.
  </p>

  <Field label="Live AUDIT-C score">
    <span class="inline-flex items-center gap-3">
      <strong class="text-lg text-base-content">{scoreDisplay(grade)}</strong>
      <span
        class="inline-block rounded-full border px-3 py-1 text-sm font-bold {riskBandColor(
          grade.riskBand
        )}"
      >
        {riskBandDisplay(grade)}
      </span>
    </span>
  </Field>

  <Field label="Clinical note" inputId="note-clinicalNote">
    <TextAreaInput
      autoResize
      id="note-clinicalNote"
      label="Clinical note"
      rows={4}
      placeholder="Free-text clinical note: context, brief intervention delivered, and any onward referral."
      bind:value={n.clinicalNote}
    />
  </Field>
</Fieldset>
