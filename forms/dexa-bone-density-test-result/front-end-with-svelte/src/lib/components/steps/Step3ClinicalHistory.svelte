<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="3. Clinical History">
  <p class="hint">The clinical question the examination was performed to answer.</p>

  <Field label="Clinical history" inputId="clinicalHistory">
    <TextAreaInput
      autoResize
      id="clinicalHistory"
      label="Clinical history"
      rows={4}
      placeholder="Clinical history, risk factors, and the question the examination was performed to answer…"
      bind:value={d.clinicalHistory}
    />
  </Field>
</Fieldset>
