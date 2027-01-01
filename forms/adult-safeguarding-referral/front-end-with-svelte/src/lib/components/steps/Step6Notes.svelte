<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.note;
</script>

<Fieldset legend="Step 6 of 6 — Incident summary">
  <p class="hint">Factual account of concerns, dates, and actions already taken.</p>

  <Field label="Factual summary of concern" inputId="note-clinicalNotes">
    <TextAreaInput
      autoResize
      id="note-clinicalNotes"
      label="Factual summary of concern"
      placeholder=""
      bind:value={s.clinicalNotes}
    />
  </Field>
</Fieldset>
