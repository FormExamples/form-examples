<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="5. Impression">
  <p class="hint">The summary impression and structured reporting category.</p>

  <Field label="Impression" inputId="impression" required>
    <TextAreaInput
      autoResize
      id="impression"
      label="Impression"
      rows={4}
      placeholder="Summary impression / conclusion answering the clinical question…"
      bind:value={d.impression}
    />
  </Field>

  <Field
    label="Reporting category"
    inputId="reportingCategory"
    description="Structured-reporting label, e.g. normal / abnormal-acute / abnormal-chronic."
  >
    <TextInput
      id="reportingCategory"
      aria-describedby="reportingCategory-desc"
      label="Reporting category"
      placeholder="e.g. abnormal-acute"
      bind:value={d.reportingCategory}
    />
  </Field>
</Fieldset>
