<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.labs;
</script>

<Fieldset legend="Step 3 of 4 — AST, lab ULN &amp; platelet count">
  <p class="hint">Use your local laboratory's AST upper limit of normal (typically 35–40 U/L).</p>

  <Field label="Serum AST (U/L)" inputId="labs-astUL">
    <NumberInput
      id="labs-astUL"
      label="Serum AST (U/L)"
      min={5}
      max={5000}
      step={1}
      bind:value={s.astUL}
    />
  </Field>

  <Field
    label="Lab AST upper limit of normal (U/L; typically 40)"
    inputId="labs-astUpperLimitNormalUL"
  >
    <NumberInput
      id="labs-astUpperLimitNormalUL"
      label="Lab AST upper limit of normal (U/L; typically 40)"
      min={15}
      max={80}
      step={1}
      bind:value={s.astUpperLimitNormalUL}
    />
  </Field>

  <Field label="Platelet count (×10⁹/L)" inputId="labs-platelets10e9L">
    <NumberInput
      id="labs-platelets10e9L"
      label="Platelet count (×10⁹/L)"
      min={10}
      max={1200}
      step={1}
      bind:value={s.platelets10e9L}
    />
  </Field>
</Fieldset>
