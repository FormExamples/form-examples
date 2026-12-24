<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="5. Findings">
  <p class="hint">The narrative findings, markedly-elevated flag, and overall result status.</p>

  <Field label="Findings narrative" inputId="findingsNarrative">
    <TextAreaInput
      autoResize
      id="findingsNarrative"
      label="Findings narrative"
      rows={5}
      placeholder="Narrative description of the measured values and their interpretation (the body of the report)…"
      bind:value={d.findingsNarrative}
    />
  </Field>

  <Field label="Markedly elevated">
    <CheckboxGroup label="Markedly elevated">
      <label>
        <CheckboxInput
          label="One or more markers are markedly elevated"
          bind:checked={d.markedlyElevated}
        /> One or more markers are markedly elevated
      </label>
    </CheckboxGroup>
  </Field>

  <Field label="Overall result status" inputId="overallResultStatus">
    <Select
      id="overallResultStatus"
      label="Overall result status"
      bind:value={d.overallResultStatus}
    >
      <option value="">Select…</option>
      <option value="normal">Normal</option>
      <option value="abnormal">Abnormal</option>
      <option value="critical">Critical</option>
    </Select>
  </Field>

  {#if d.markedlyElevated || d.trend === 'rising'}
    <Alert type="warning" heading="Action signal present">
      <p>
        A markedly elevated value or a rising trend on treatment classifies the result as abnormal
        and escalates the follow-up to an urgent oncology review.
      </p>
    </Alert>
  {/if}
</Fieldset>
