<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="5. Interpretation">
  <p class="hint">The narrative interpretation and a structured reporting category.</p>

  <Field label="Interpretation" inputId="interpretation">
    <TextAreaInput
      autoResize
      id="interpretation"
      label="Interpretation"
      rows={5}
      placeholder="Narrative interpretation of the ECG findings (the body of the report)…"
      bind:value={d.interpretation}
    />
  </Field>

  <Field
    label="Reporting category"
    inputId="reportingCategory"
    description="Structured-reporting category or coded label for the dominant interpretation."
  >
    <TextInput
      id="reportingCategory"
      aria-describedby="reportingCategory-desc"
      label="Reporting category"
      placeholder="e.g. acute-ischaemia, actionable-finding, normal"
      bind:value={d.reportingCategory}
    />
  </Field>
</Fieldset>
