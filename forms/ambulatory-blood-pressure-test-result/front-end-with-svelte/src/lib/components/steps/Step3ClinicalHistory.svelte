<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = $state(resultStore.data);
</script>

<Fieldset legend="3. Clinical History">
  <p class="hint">The clinical question and any comparison with previous monitoring.</p>

  <Field label="Clinical history" inputId="clinicalHistory">
    <TextAreaInput
      autoResize
      id="clinicalHistory"
      label="Clinical history"
      rows={3}
      placeholder="Clinical history and the question the monitoring was performed to answer…"
      bind:value={d.clinicalHistory}
    />
  </Field>

  <Field label="Comparison with previous monitoring" inputId="comparisonWithPrevious">
    <TextAreaInput
      autoResize
      id="comparisonWithPrevious"
      label="Comparison with previous monitoring"
      rows={3}
      placeholder="Relevant previous ambulatory or home monitoring studies and changes since…"
      bind:value={d.comparisonWithPrevious}
    />
  </Field>
</Fieldset>
