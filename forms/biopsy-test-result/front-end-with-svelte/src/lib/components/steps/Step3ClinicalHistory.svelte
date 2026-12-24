<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="3. Clinical History">
  <p class="hint">The clinical question and any comparison with previous histopathology.</p>

  <Field label="Clinical history" inputId="clinicalHistory">
    <TextAreaInput
      autoResize
      id="clinicalHistory"
      label="Clinical history"
      rows={3}
      placeholder="Clinical history and the question the biopsy was performed to answer…"
      bind:value={d.clinicalHistory}
    />
  </Field>

  <Field label="Comparison with previous histopathology" inputId="comparisonWithPrevious">
    <TextAreaInput
      autoResize
      id="comparisonWithPrevious"
      label="Comparison with previous histopathology"
      rows={3}
      placeholder="Relevant previous histopathology or cytology and changes since…"
      bind:value={d.comparisonWithPrevious}
    />
  </Field>
</Fieldset>
