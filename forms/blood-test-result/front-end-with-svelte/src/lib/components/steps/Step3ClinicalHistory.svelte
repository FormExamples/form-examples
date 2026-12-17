<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="3. Clinical History">
  <p class="hint">The clinical question and any comparison with previous results.</p>

  <Field label="Clinical history" inputId="clinicalHistory">
    <TextAreaInput
      id="clinicalHistory"
      label="Clinical history"
      rows={3}
      placeholder="Clinical history and the question the test was performed to answer…"
      bind:value={d.clinicalHistory}
    />
  </Field>

  <Field label="Comparison with previous results" inputId="comparisonWithPrevious">
    <TextAreaInput
      id="comparisonWithPrevious"
      label="Comparison with previous results"
      rows={3}
      placeholder="Relevant previous results and changes since (trend / delta)…"
      bind:value={d.comparisonWithPrevious}
    />
  </Field>
</Fieldset>
