<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const r = assessment.data.result;
</script>

<Fieldset legend="Step 5 of 7 — FIT result">
  <p class="hint">
    Record the measured faecal haemoglobin and the screening threshold applied. This example
    defaults to 120 &micro;g Hb/g. Confirm kit return, sample adequacy and symptoms before recall.
  </p>

  <Field
    label="Faecal haemoglobin (&micro;g Hb/g)"
    description="Leave blank when no valid sample was analysed."
    inputId="result-faecalHaemoglobinUgG"
  >
    <NumberInput
      id="result-faecalHaemoglobinUgG"
      aria-describedby="result-faecalHaemoglobinUgG-desc"
      label="Faecal haemoglobin"
      min={0}
      max={1000}
      step={1}
      bind:value={r.faecalHaemoglobinUgG}
    />
  </Field>

  <Field label="Programme threshold applied (&micro;g Hb/g)" inputId="result-thresholdApplied">
    <NumberInput
      id="result-thresholdApplied"
      label="Programme threshold applied"
      min={0}
      max={1000}
      step={1}
      bind:value={r.thresholdApplied}
    />
  </Field>

  <Field label="Assay / analyser" inputId="result-assay">
    <TextInput
      id="result-assay"
      label="Assay / analyser"
      placeholder="e.g. OC-Sensor io"
      bind:value={r.assay}
    />
  </Field>
</Fieldset>
