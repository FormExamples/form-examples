<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.fluid;
</script>

<Fieldset legend="Step 3 of 4 — Weight &amp; maintenance protocol">
  <p class="hint">
    Use isotonic crystalloid for maintenance per NICE NG29; apply 2/3 restriction when SIADH risk is
    present.
  </p>

  <Field label="Body weight (kg)" inputId="fluid-weightKg">
    <NumberInput
      id="fluid-weightKg"
      label="Body weight (kg)"
      min={1}
      max={200}
      step={0.5}
      bind:value={s.weightKg}
    />
  </Field>

  <Field label="Maintenance fluid regimen">
    <RadioGroup label="Maintenance fluid regimen">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fluid-fluidRestriction"
          value="full-maintenance"
          bind:group={s.fluidRestriction}
        />
        Full 100% Holliday-Segar maintenance
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fluid-fluidRestriction"
          value="two-thirds"
          bind:group={s.fluidRestriction}
        />
        Restricted 2/3 maintenance (e.g. SIADH/meningitis/pneumonia)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
