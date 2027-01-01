<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.note;
</script>

<Fieldset legend="Step 6 of 6 — Clinical notes">
  <p class="hint">Escalation actions taken and clinical handover notes.</p>

  <Field label="Clinical notes" inputId="note-clinicalNotes">
    <TextAreaInput
      autoResize
      id="note-clinicalNotes"
      label="Clinical notes"
      placeholder="Escalation details, review findings..."
      bind:value={s.clinicalNotes}
    />
  </Field>
</Fieldset>
