<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.iron;
</script>

<Fieldset legend="Step 3 of 4 — Weight &amp; haemoglobin inputs">
  <p class="hint">
    Enter haemoglobin in g/dL (divide g/L by 10; e.g. 95 g/L = 9.5 g/dL). Ideal body weight is
    recommended in obesity.
  </p>

  <Field label="Body weight (kg)" inputId="iron-weightKg">
    <NumberInput
      id="iron-weightKg"
      label="Body weight (kg)"
      min={10}
      max={200}
      step={0.5}
      bind:value={s.weightKg}
    />
  </Field>

  <Field label="Target haemoglobin (g/dL; typically 13–15)" inputId="iron-targetHbGDl">
    <NumberInput
      id="iron-targetHbGDl"
      label="Target haemoglobin (g/dL; typically 13–15)"
      min={10}
      max={17}
      step={0.1}
      bind:value={s.targetHbGDl}
    />
  </Field>

  <Field label="Actual haemoglobin (g/dL)" inputId="iron-actualHbGDl">
    <NumberInput
      id="iron-actualHbGDl"
      label="Actual haemoglobin (g/dL)"
      min={3}
      max={18}
      step={0.1}
      bind:value={s.actualHbGDl}
    />
  </Field>
</Fieldset>
