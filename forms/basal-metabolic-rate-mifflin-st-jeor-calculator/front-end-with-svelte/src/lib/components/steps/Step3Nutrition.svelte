<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.nutrition;
</script>

<Fieldset legend="Step 3 of 4 — Anthropometrics &amp; activity level">
  <p class="hint">Enter age, weight, height, sex, and habitual physical activity level.</p>

  <Field label="Age (years)" inputId="nutrition-ageYears">
    <NumberInput
      id="nutrition-ageYears"
      label="Age (years)"
      min={18}
      max={110}
      step={1}
      bind:value={s.ageYears}
    />
  </Field>

  <Field label="Body weight (kg)" inputId="nutrition-weightKg">
    <NumberInput
      id="nutrition-weightKg"
      label="Body weight (kg)"
      min={25}
      max={250}
      step={0.5}
      bind:value={s.weightKg}
    />
  </Field>

  <Field label="Height (cm)" inputId="nutrition-heightCm">
    <NumberInput
      id="nutrition-heightCm"
      label="Height (cm)"
      min={120}
      max={230}
      step={1}
      bind:value={s.heightCm}
    />
  </Field>

  <Field label="Biological sex">
    <RadioGroup label="Biological sex">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="nutrition-sex"
          value="male"
          bind:group={s.sex}
        />
        Male (+5)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="nutrition-sex"
          value="female"
          bind:group={s.sex}
        />
        Female (-161)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Activity multiplier" inputId="nutrition-activityLevel">
    <Select id="nutrition-activityLevel" label="Activity multiplier" bind:value={s.activityLevel}>
      <option value="">— Select —</option>
      <option value="sedentary">Sedentary (×1.20 — little/no exercise)</option>
      <option value="lightly-active">Lightly active (×1.375 — 1–3 days/wk)</option>
      <option value="moderately-active">Moderately active (×1.55 — 3–5 days/wk)</option>
      <option value="very-active">Very active (×1.725 — 6–7 days/wk)</option>
      <option value="extra-active">Extra active (×1.90 — physical job / athlete)</option>
    </Select>
  </Field>
</Fieldset>
