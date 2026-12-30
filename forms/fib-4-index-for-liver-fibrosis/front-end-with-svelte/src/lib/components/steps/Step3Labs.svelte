<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.labs;
</script>

<Fieldset legend="Step 3 of 4 — Age &amp; laboratory inputs">
  <p class="hint">Enter patient age, AST, ALT, and platelet count.</p>

  <Field label="Age (years)" inputId="labs-ageYears">
    <NumberInput
      id="labs-ageYears"
      label="Age (years)"
      min={18}
      max={120}
      step={1}
      bind:value={s.ageYears}
    />
  </Field>

  <Field label="AST (U/L)" inputId="labs-astUL">
    <NumberInput
      id="labs-astUL"
      label="AST (U/L)"
      min={1}
      max={5000}
      step={1}
      bind:value={s.astUL}
    />
  </Field>

  <Field label="ALT (U/L)" inputId="labs-altUL">
    <NumberInput
      id="labs-altUL"
      label="ALT (U/L)"
      min={1}
      max={5000}
      step={1}
      bind:value={s.altUL}
    />
  </Field>

  <Field label="Platelets (×10⁹/L)" inputId="labs-platelets10e9L">
    <NumberInput
      id="labs-platelets10e9L"
      label="Platelets (×10⁹/L)"
      min={5}
      max={1500}
      step={1}
      bind:value={s.platelets10e9L}
    />
  </Field>
</Fieldset>
