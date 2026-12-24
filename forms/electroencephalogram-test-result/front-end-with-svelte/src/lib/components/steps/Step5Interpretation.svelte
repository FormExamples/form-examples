<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="5. Interpretation">
  <p class="hint">
    Correlate the findings with the clinical context and the structured-reporting category.
  </p>

  <Field label="Clinical correlation" inputId="clinicalCorrelation">
    <TextAreaInput
      autoResize
      id="clinicalCorrelation"
      label="Clinical correlation"
      rows={4}
      placeholder="Correlation of the EEG findings with the clinical context and question…"
      bind:value={d.clinicalCorrelation}
    />
  </Field>

  <Field
    label="Reporting category"
    inputId="reportingCategory"
    description="A structured-reporting category label (e.g. a SCORE category or epileptiform-classification label)."
  >
    <TextInput
      id="reportingCategory"
      aria-describedby="reportingCategory-desc"
      label="Reporting category"
      placeholder="e.g. SCORE: focal epileptiform"
      bind:value={d.reportingCategory}
    />
  </Field>
</Fieldset>
