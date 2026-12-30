<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.smoking;
</script>

<Fieldset legend="Step 3 of 4 — Tobacco exposure history">
  <p class="hint">
    20 cigarettes = 1 standard pack. Enter 0 for years since quitting if currently smoking or never
    smoked.
  </p>

  <Field label="Age (years)" inputId="smoking-ageYears">
    <NumberInput
      id="smoking-ageYears"
      label="Age (years)"
      min={16}
      max={110}
      step={1}
      bind:value={s.ageYears}
    />
  </Field>

  <Field label="Average cigarettes smoked per day" inputId="smoking-cigarettesPerDay">
    <NumberInput
      id="smoking-cigarettesPerDay"
      label="Average cigarettes smoked per day"
      min={0}
      max={120}
      step={1}
      bind:value={s.cigarettesPerDay}
    />
  </Field>

  <Field label="Total years smoked" inputId="smoking-yearsSmoked">
    <NumberInput
      id="smoking-yearsSmoked"
      label="Total years smoked"
      min={0}
      max={90}
      step={1}
      bind:value={s.yearsSmoked}
    />
  </Field>

  <Field
    label="Years since quitting (0 if current or never smoker)"
    inputId="smoking-yearsSinceQuit"
  >
    <NumberInput
      id="smoking-yearsSinceQuit"
      label="Years since quitting (0 if current or never smoker)"
      min={0}
      max={80}
      step={1}
      bind:value={s.yearsSinceQuit}
    />
  </Field>

  <Field label="Current smoking status">
    <RadioGroup label="Current smoking status">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="smoking-smokingStatus"
          value="never"
          bind:group={s.smokingStatus}
        />
        Never smoked
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="smoking-smokingStatus"
          value="former"
          bind:group={s.smokingStatus}
        />
        Former smoker
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="smoking-smokingStatus"
          value="current"
          bind:group={s.smokingStatus}
        />
        Current smoker
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
