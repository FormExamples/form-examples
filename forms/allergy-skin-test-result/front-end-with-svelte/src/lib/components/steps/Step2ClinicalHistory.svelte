<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = $state(resultStore.data);
</script>

<Fieldset legend="2. Clinical History">
  <p class="hint">The clinical history and the question the test was performed to answer.</p>

  <Field label="Clinical history" inputId="clinicalHistory">
    <TextAreaInput
      autoResize
      id="clinicalHistory"
      label="Clinical history"
      rows={4}
      placeholder="Clinical history, suspected triggers, and the question the test was performed to answer…"
      bind:value={d.clinicalHistory}
    />
  </Field>
</Fieldset>
