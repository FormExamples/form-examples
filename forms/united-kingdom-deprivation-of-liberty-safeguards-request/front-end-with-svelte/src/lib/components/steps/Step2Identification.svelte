<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.identification;
</script>

<Fieldset legend="Step 2 of 4 — Patient identification">
  <p class="hint">Local patient identifier and relevant baseline demographics.</p>

  <Field label="Patient identifier" required inputId="identification-patientIdentifier">
    <TextInput
      id="identification-patientIdentifier"
      label="Patient identifier"
      placeholder="e.g. NHS-1001"
      required
      bind:value={s.patientIdentifier}
    />
  </Field>
</Fieldset>
