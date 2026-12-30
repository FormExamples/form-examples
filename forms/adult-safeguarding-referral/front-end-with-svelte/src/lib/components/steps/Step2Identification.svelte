<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.identification;
</script>

<Fieldset legend="Step 2 of 6 — Adult at risk">
  <p class="hint">Record local identifier for the adult at risk.</p>

  <Field label="Adult identifier" required inputId="identification-patientIdentifier">
    <TextInput
      id="identification-patientIdentifier"
      label="Adult identifier"
      required
      bind:value={s.patientIdentifier}
    />
  </Field>
</Fieldset>
