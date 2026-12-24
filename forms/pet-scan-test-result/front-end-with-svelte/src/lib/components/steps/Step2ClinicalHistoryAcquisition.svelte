<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="2. Clinical History & Acquisition">
  <p class="hint">The clinical question, acquisition data, and examination adequacy.</p>

  <Field label="Clinical history" inputId="clinicalHistory">
    <TextAreaInput
      autoResize
      id="clinicalHistory"
      label="Clinical history"
      rows={3}
      placeholder="Clinical history and the question the examination was performed to answer…"
      bind:value={d.clinicalHistory}
    />
  </Field>

  <Field
    label="Pre-injection blood glucose (mmol/L)"
    inputId="bloodGlucoseMmolL"
    description="FDG uptake quality depends on glucose control, typically below 11 mmol/L."
  >
    <NumberInput
      id="bloodGlucoseMmolL"
      aria-describedby="bloodGlucoseMmolL-desc"
      label="Pre-injection blood glucose (mmol/L)"
      min={0}
      max={60}
      step={0.1}
      bind:value={d.bloodGlucoseMmolL}
    />
  </Field>

  <Field
    label="Injected activity (MBq)"
    inputId="injectedActivityMbq"
    description="Administered radiopharmaceutical activity for IR(ME)R dose audit."
  >
    <NumberInput
      id="injectedActivityMbq"
      aria-describedby="injectedActivityMbq-desc"
      label="Injected activity (MBq)"
      min={0}
      max={100000}
      step={0.1}
      bind:value={d.injectedActivityMbq}
    />
  </Field>

  <Field label="Examination adequacy" inputId="examinationAdequacy">
    <Select
      id="examinationAdequacy"
      label="Examination adequacy"
      bind:value={d.examinationAdequacy}
    >
      <option value="">Select…</option>
      <option value="adequate">Adequate</option>
      <option value="limited">Limited</option>
      <option value="non-diagnostic">Non-diagnostic</option>
    </Select>
  </Field>

  {#if d.bloodGlucoseMmolL !== null && d.bloodGlucoseMmolL >= 11}
    <Alert type="warning" heading="Elevated blood glucose">
      <p>
        Pre-injection blood glucose is 11 mmol/L or higher; FDG uptake quality may be reduced.
        Document the level and consider its effect on interpretation.
      </p>
    </Alert>
  {/if}
</Fieldset>
