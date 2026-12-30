<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.growth;
</script>

<Fieldset legend="Step 3 of 4 — Parental heights &amp; child sex">
  <p class="hint">
    Directly measured stadiometer parental heights are significantly more accurate than
    self-reported heights.
  </p>

  <Field label="Mother height (cm)" inputId="growth-motherHeightCm">
    <NumberInput
      id="growth-motherHeightCm"
      label="Mother height (cm)"
      min={120}
      max={215}
      step={0.5}
      bind:value={s.motherHeightCm}
    />
  </Field>

  <Field label="Father height (cm)" inputId="growth-fatherHeightCm">
    <NumberInput
      id="growth-fatherHeightCm"
      label="Father height (cm)"
      min={125}
      max={230}
      step={0.5}
      bind:value={s.fatherHeightCm}
    />
  </Field>

  <Field label="Child biological sex">
    <RadioGroup label="Child biological sex">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="growth-childSex"
          value="male"
          bind:group={s.childSex}
        />
        Boy (+13 cm adjustment)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="growth-childSex"
          value="female"
          bind:group={s.childSex}
        />
        Girl (-13 cm adjustment)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
