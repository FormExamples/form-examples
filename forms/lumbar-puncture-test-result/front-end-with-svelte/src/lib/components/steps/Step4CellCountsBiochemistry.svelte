<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = resultStore.data;
</script>

<Fieldset legend="4. Cell Counts & Biochemistry">
  <p class="hint">
    CSF cell counts and biochemistry, interpreted against standard reference ranges.
  </p>

  <Field
    label="White cell count (/µL)"
    inputId="csfWhiteCellCount"
    description="Normal adult typically < 5/µL; neutrophil predominance suggests bacterial infection."
  >
    <NumberInput
      id="csfWhiteCellCount"
      aria-describedby="csfWhiteCellCount-desc"
      label="White cell count (/µL)"
      min={0}
      max={1000000}
      step={0.1}
      bind:value={d.csfWhiteCellCount}
    />
  </Field>

  <Field
    label="Red cell count (/µL)"
    inputId="csfRedCellCount"
    description="Raised in a traumatic tap or subarachnoid haemorrhage."
  >
    <NumberInput
      id="csfRedCellCount"
      aria-describedby="csfRedCellCount-desc"
      label="Red cell count (/µL)"
      min={0}
      max={100000000}
      step={0.1}
      bind:value={d.csfRedCellCount}
    />
  </Field>

  <Field
    label="Protein (g/L)"
    inputId="csfProteinGL"
    description="Normal adult typically 0.15–0.45 g/L."
  >
    <NumberInput
      id="csfProteinGL"
      aria-describedby="csfProteinGL-desc"
      label="Protein (g/L)"
      min={0}
      max={100}
      step={0.01}
      bind:value={d.csfProteinGL}
    />
  </Field>

  <Field
    label="Glucose (mmol/L)"
    inputId="csfGlucoseMmolL"
    description="Interpret against the paired serum glucose; low in bacterial meningitis."
  >
    <NumberInput
      id="csfGlucoseMmolL"
      aria-describedby="csfGlucoseMmolL-desc"
      label="Glucose (mmol/L)"
      min={0}
      max={50}
      step={0.01}
      bind:value={d.csfGlucoseMmolL}
    />
  </Field>

  <Field
    label="CSF:serum glucose ratio"
    inputId="csfSerumGlucoseRatio"
    description="Normal approximately 0.6; < 0.4 suggests bacterial meningitis."
  >
    <NumberInput
      id="csfSerumGlucoseRatio"
      aria-describedby="csfSerumGlucoseRatio-desc"
      label="CSF:serum glucose ratio"
      min={0}
      max={2}
      step={0.01}
      bind:value={d.csfSerumGlucoseRatio}
    />
  </Field>

  <Field
    label="Lactate (mmol/L)"
    inputId="csfLactateMmolL"
    description="Raised (typically > 3.5 mmol/L) supports bacterial meningitis."
  >
    <NumberInput
      id="csfLactateMmolL"
      aria-describedby="csfLactateMmolL-desc"
      label="Lactate (mmol/L)"
      min={0}
      max={50}
      step={0.01}
      bind:value={d.csfLactateMmolL}
    />
  </Field>
</Fieldset>
