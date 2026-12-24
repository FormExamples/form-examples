<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = $state(resultStore.data);
</script>

<Fieldset legend="2. Recording Adequacy">
  <p class="hint">Whether enough valid readings were captured for a diagnostic interpretation.</p>

  <Field
    label="Valid readings (%)"
    inputId="validReadingsPercent"
    description="Percentage of successful readings over the monitoring period; ABPM is generally adequate at >= 70%."
  >
    <NumberInput
      id="validReadingsPercent"
      aria-describedby="validReadingsPercent-desc"
      label="Valid readings (%)"
      min={0}
      max={100}
      step={0.1}
      bind:value={d.validReadingsPercent}
    />
  </Field>

  <Field label="Recording adequate">
    <CheckboxGroup label="Recording adequate">
      <label>
        <CheckboxInput
          label="Recording met the adequacy threshold for a diagnostic interpretation"
          bind:checked={d.recordingAdequate}
        /> Recording met the adequacy threshold for a diagnostic interpretation
      </label>
    </CheckboxGroup>
  </Field>

  {#if !d.recordingAdequate && d.validReadingsPercent !== null && d.validReadingsPercent < 70}
    <Alert type="warning" heading="Inadequate recording">
      <p>
        Fewer than 70% of readings were valid. Diagnostic confidence may be reduced; consider
        repeating the monitoring period.
      </p>
    </Alert>
  {/if}
</Fieldset>
