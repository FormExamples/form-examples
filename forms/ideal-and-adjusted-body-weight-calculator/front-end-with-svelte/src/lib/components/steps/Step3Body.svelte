<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.body;
</script>

<Fieldset legend="Step 3 of 4 — Height, actual weight &amp; sex">
  <p class="hint">
    Always measure supine height accurately in ICU before setting mechanical ventilation.
  </p>

  <Field label="Measured height (cm)" inputId="body-heightCm">
    <NumberInput
      id="body-heightCm"
      label="Measured height (cm)"
      min={130}
      max={225}
      step={1}
      bind:value={s.heightCm}
    />
  </Field>

  <Field label="Actual body weight (kg)" inputId="body-actualWeightKg">
    <NumberInput
      id="body-actualWeightKg"
      label="Actual body weight (kg)"
      min={25}
      max={300}
      step={0.5}
      bind:value={s.actualWeightKg}
    />
  </Field>

  <Field label="Biological sex">
    <RadioGroup label="Biological sex">
      <label>
        <input type="radio" class="radio-input" name="body-sex" value="male" bind:group={s.sex} />
        Male (base 50.0 kg)
      </label>
      <label>
        <input type="radio" class="radio-input" name="body-sex" value="female" bind:group={s.sex} />
        Female (base 45.5 kg)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
