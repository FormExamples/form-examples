<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.renal;
</script>

<Fieldset legend="Step 3 of 4 — Child height &amp; serum creatinine">
  <p class="hint">
    Validated for children aged 1–16 years using IDMS-traceable enzymatic serum creatinine.
  </p>

  <Field label="Child height / length (cm)" inputId="renal-heightCm">
    <NumberInput
      id="renal-heightCm"
      label="Child height / length (cm)"
      min={45}
      max={200}
      step={0.5}
      bind:value={s.heightCm}
    />
  </Field>

  <Field
    label="Serum creatinine (µmol/L; multiply mg/dL by 88.4)"
    inputId="renal-serumCreatinineUmolL"
  >
    <NumberInput
      id="renal-serumCreatinineUmolL"
      label="Serum creatinine (µmol/L; multiply mg/dL by 88.4)"
      min={10}
      max={1500}
      step={1}
      bind:value={s.serumCreatinineUmolL}
    />
  </Field>
</Fieldset>
