<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.chemo;
</script>

<Fieldset legend="Step 3 of 4 — Target AUC &amp; patient GFR">
  <p class="hint">
    GFR is automatically capped at 125 mL/min per FDA/GOG oncology safety standards.
  </p>

  <Field label="Target AUC (mg·min/mL; typically 2–7)" inputId="chemo-targetAuc">
    <NumberInput
      id="chemo-targetAuc"
      label="Target AUC (mg·min/mL; typically 2–7)"
      min={1}
      max={8}
      step={0.5}
      bind:value={s.targetAuc}
    />
  </Field>

  <Field label="Patient GFR (mL/min; nuclear medicine or Cockcroft-Gault)" inputId="chemo-gfrMlMin">
    <NumberInput
      id="chemo-gfrMlMin"
      label="Patient GFR (mL/min; nuclear medicine or Cockcroft-Gault)"
      min={5}
      max={250}
      step={1}
      bind:value={s.gfrMlMin}
    />
  </Field>
</Fieldset>
