<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.note;
</script>

<Fieldset legend="Step 7 of 7 — Rationale &amp; clinical notes">
  <p class="hint">Evidence supporting the capacity determination.</p>

  <Field label="Assessment rationale" inputId="note-clinicalNotes">
    <TextAreaInput
      autoResize
      id="note-clinicalNotes"
      label="Assessment rationale"
      placeholder=""
      bind:value={s.clinicalNotes}
    />
  </Field>
</Fieldset>
