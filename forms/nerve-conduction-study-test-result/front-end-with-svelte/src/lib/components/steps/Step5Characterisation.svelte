<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;

  // A severe, demyelinating peripheral neuropathy is treated as a severe acute
  // neuropathy (e.g. a GBS pattern) and auto-escalates to a critical alert.
  const isSevereAcuteNeuropathy = $derived(
    d.peripheralNeuropathy && d.severity === 'severe' && d.pattern === 'demyelinating'
  );
</script>

<Fieldset legend="5. Characterisation">
  <p class="hint">The overall severity and predominant pathophysiological pattern.</p>

  <Field
    label="Severity"
    inputId="severity"
    description="AANEM severity descriptor for the predominant abnormality."
  >
    <Select id="severity" aria-describedby="severity-desc" label="Severity" bind:value={d.severity}>
      <option value="">Select…</option>
      <option value="mild">Mild</option>
      <option value="moderate">Moderate</option>
      <option value="severe">Severe</option>
      <option value="not-applicable">Not applicable</option>
    </Select>
  </Field>

  <Field
    label="Pattern"
    inputId="pattern"
    description="Predominant pathophysiological pattern (axonal vs demyelinating)."
  >
    <Select id="pattern" aria-describedby="pattern-desc" label="Pattern" bind:value={d.pattern}>
      <option value="">Select…</option>
      <option value="demyelinating">Demyelinating</option>
      <option value="axonal">Axonal</option>
      <option value="mixed">Mixed</option>
      <option value="not-applicable">Not applicable</option>
    </Select>
  </Field>

  {#if isSevereAcuteNeuropathy}
    <Alert type="error" heading="Severe acute neuropathy pattern">
      <p>
        A severe, demyelinating peripheral neuropathy (e.g. a Guillain-Barré syndrome pattern)
        auto-escalates the follow-up urgency to a critical alert and warrants urgent neurology
        review.
      </p>
    </Alert>
  {/if}
</Fieldset>
