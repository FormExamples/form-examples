<script lang="ts">
  import { isAboDiscrepancy } from '#lib/engine/utils.js';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="3. ABO / RhD Grouping">
  <p class="hint">
    The determined ABO and RhD group and concordance with the historical group on record.
  </p>

  <Field label="ABO group" inputId="aboGroup">
    <Select id="aboGroup" label="ABO group" bind:value={d.aboGroup}>
      <option value="">Select…</option>
      <option value="a">A</option>
      <option value="b">B</option>
      <option value="o">O</option>
      <option value="ab">AB</option>
    </Select>
  </Field>

  <Field label="RhD group" inputId="rhdGroup">
    <Select id="rhdGroup" label="RhD group" bind:value={d.rhdGroup}>
      <option value="">Select…</option>
      <option value="positive">RhD positive</option>
      <option value="negative">RhD negative</option>
    </Select>
  </Field>

  <Field label="Historical-group concordance">
    <CheckboxGroup label="Historical-group concordance">
      <label>
        <CheckboxInput
          label="Current group is concordant with the historical group on record"
          bind:checked={d.historicalGroupConcordant}
        /> Current group is concordant with the historical group on record
      </label>
    </CheckboxGroup>
  </Field>

  {#if isAboDiscrepancy(d)}
    <Alert type="error" heading="ABO discrepancy">
      <p>
        The current group is not concordant with the historical group. This is a possible
        Wrong-Blood-in-Tube / identity event: it auto-escalates the follow-up urgency to a critical
        alert. Do not issue until the discrepancy is resolved.
      </p>
    </Alert>
  {/if}
</Fieldset>
