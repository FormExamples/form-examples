<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="4. Measurements & Comparison">
  <p class="hint">Key metabolic measurements, comparison, and treatment response.</p>

  <Field
    label="SUVmax"
    inputId="suvMax"
    description="Maximum standardised uptake value of the most-avid reference lesion."
  >
    <NumberInput
      id="suvMax"
      aria-describedby="suvMax-desc"
      label="SUVmax"
      min={0}
      max={1000}
      step={0.1}
      bind:value={d.suvMax}
    />
  </Field>

  <Field
    label="Largest lesion size (mm)"
    inputId="largestLesionSizeMm"
    description="Largest lesion long-axis size, for surveillance and categorisation."
  >
    <NumberInput
      id="largestLesionSizeMm"
      aria-describedby="largestLesionSizeMm-desc"
      label="Largest lesion size (mm)"
      min={0}
      max={2000}
      step={0.1}
      bind:value={d.largestLesionSizeMm}
    />
  </Field>

  <Field label="Comparison with previous imaging" inputId="comparisonWithPrevious">
    <TextAreaInput
      autoResize
      id="comparisonWithPrevious"
      label="Comparison with previous imaging"
      rows={3}
      placeholder="Relevant previous PET-CT or other studies and metabolic changes since…"
      bind:value={d.comparisonWithPrevious}
    />
  </Field>

  <Field
    label="Treatment response"
    inputId="treatmentResponse"
    description="Metabolic response category (maps onto PERCIST)."
  >
    <Select
      id="treatmentResponse"
      aria-describedby="treatmentResponse-desc"
      label="Treatment response"
      bind:value={d.treatmentResponse}
    >
      <option value="">Select…</option>
      <option value="complete">Complete metabolic response</option>
      <option value="partial">Partial metabolic response</option>
      <option value="stable">Stable metabolic disease</option>
      <option value="progressive">Progressive metabolic disease</option>
      <option value="not-applicable">Not applicable</option>
    </Select>
  </Field>

  {#if d.treatmentResponse === 'progressive'}
    <Alert type="error" heading="Progressive metabolic disease">
      <p>
        A progressive treatment response auto-escalates the follow-up urgency to a critical alert.
        Ensure the result is communicated to the referrer on sign-off.
      </p>
    </Alert>
  {/if}
</Fieldset>
