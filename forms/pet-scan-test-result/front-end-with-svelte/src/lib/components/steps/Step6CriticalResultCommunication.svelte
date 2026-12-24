<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { CheckboxGroup, CheckboxInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';
  import { hasCriticalFinding } from '#lib/engine/utils.js';

  const d = resultStore.data;

  const critical = $derived(hasCriticalFinding(d));
</script>

<Fieldset legend="6. Critical-result Communication">
  <p class="hint">
    Record whether a critical or unexpected significant result was communicated to the referrer.
  </p>

  {#if critical && !d.criticalResultCommunicated}
    <Alert type="error" heading="Critical-result alert">
      <p>
        This report contains a critical finding (distant metastasis or progressive disease).
        Communicate the result directly to the referrer and record it below.
      </p>
    </Alert>
  {/if}

  <Field label="Critical-result communication">
    <CheckboxGroup label="Critical-result communication">
      <label>
        <CheckboxInput
          label="Critical / urgent result communicated to referrer"
          bind:checked={d.criticalResultCommunicated}
        /> Critical / urgent result communicated to referrer
      </label>
    </CheckboxGroup>
  </Field>

  <Field label="Reported to" inputId="reportedTo">
    <TextInput
      id="reportedTo"
      label="Reported to"
      placeholder="Who was informed, with date and time"
      bind:value={d.reportedTo}
    />
  </Field>
</Fieldset>
