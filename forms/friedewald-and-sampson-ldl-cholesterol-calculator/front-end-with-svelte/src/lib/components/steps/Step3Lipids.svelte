<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.lipids;
</script>

<Fieldset legend="Step 3 of 4 — Lipid panel inputs (SI mmol/L)">
  <p class="hint">
    Enter Total Cholesterol, HDL-C, and Triglycerides in mmol/L (divide mg/dL by 38.67 for TC/HDL or
    88.57 for TG).
  </p>

  <Field label="Total cholesterol (mmol/L)" inputId="lipids-totalCholesterolMmolL">
    <NumberInput
      id="lipids-totalCholesterolMmolL"
      label="Total cholesterol (mmol/L)"
      min={1.5}
      max={20.0}
      step={0.1}
      bind:value={s.totalCholesterolMmolL}
    />
  </Field>

  <Field label="HDL cholesterol (mmol/L)" inputId="lipids-hdlCholesterolMmolL">
    <NumberInput
      id="lipids-hdlCholesterolMmolL"
      label="HDL cholesterol (mmol/L)"
      min={0.2}
      max={5.0}
      step={0.1}
      bind:value={s.hdlCholesterolMmolL}
    />
  </Field>

  <Field label="Triglycerides (mmol/L)" inputId="lipids-triglyceridesMmolL">
    <NumberInput
      id="lipids-triglyceridesMmolL"
      label="Triglycerides (mmol/L)"
      min={0.2}
      max={25.0}
      step={0.1}
      bind:value={s.triglyceridesMmolL}
    />
  </Field>
</Fieldset>
