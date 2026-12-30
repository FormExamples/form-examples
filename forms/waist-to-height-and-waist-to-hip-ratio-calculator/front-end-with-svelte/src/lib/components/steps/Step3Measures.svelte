<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.measures;
</script>

<Fieldset legend="Step 3 of 4 — Waist, hip &amp; height measurements (cm)">
  <p class="hint">
    Measure waist midway between lowest rib and iliac crest at the end of normal expiration.
  </p>

  <Field label="Waist circumference (cm)" inputId="measures-waistCm">
    <NumberInput
      id="measures-waistCm"
      label="Waist circumference (cm)"
      min={40}
      max={220}
      step={0.5}
      bind:value={s.waistCm}
    />
  </Field>

  <Field label="Hip circumference (cm)" inputId="measures-hipCm">
    <NumberInput
      id="measures-hipCm"
      label="Hip circumference (cm)"
      min={50}
      max={220}
      step={0.5}
      bind:value={s.hipCm}
    />
  </Field>

  <Field label="Height (cm)" inputId="measures-heightCm">
    <NumberInput
      id="measures-heightCm"
      label="Height (cm)"
      min={120}
      max={230}
      step={0.5}
      bind:value={s.heightCm}
    />
  </Field>

  <Field label="Biological sex (for WHO WHR threshold)">
    <RadioGroup label="Biological sex (for WHO WHR threshold)">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="measures-sex"
          value="female"
          bind:group={s.sex}
        />
        Female (WHO WHR &gt;= 0.85)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="measures-sex"
          value="male"
          bind:group={s.sex}
        />
        Male (WHO WHR &gt;= 0.90)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
