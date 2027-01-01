<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.body;
</script>

<Fieldset legend="Step 3 of 4 — Tape-measure circumferences (cm)">
  <p class="hint">
    Measure neck just below larynx, waist at navel (men) or narrowest point (women), and hips at
    widest point.
  </p>

  <Field label="Biological sex">
    <RadioGroup label="Biological sex">
      <label>
        <input type="radio" class="radio-input" name="body-sex" value="male" bind:group={s.sex} />
        Male
      </label>
      <label>
        <input type="radio" class="radio-input" name="body-sex" value="female" bind:group={s.sex} />
        Female
      </label>
    </RadioGroup>
  </Field>

  <Field label="Height (cm)" inputId="body-heightCm">
    <NumberInput
      id="body-heightCm"
      label="Height (cm)"
      min={130}
      max={225}
      step={0.5}
      bind:value={s.heightCm}
    />
  </Field>

  <Field label="Neck circumference (cm)" inputId="body-neckCm">
    <NumberInput
      id="body-neckCm"
      label="Neck circumference (cm)"
      min={25}
      max={60}
      step={0.5}
      bind:value={s.neckCm}
    />
  </Field>

  <Field label="Waist circumference (cm)" inputId="body-waistCm">
    <NumberInput
      id="body-waistCm"
      label="Waist circumference (cm)"
      min={45}
      max={200}
      step={0.5}
      bind:value={s.waistCm}
    />
  </Field>

  <Field label="Hip circumference (cm) — women only" inputId="body-hipCm">
    <NumberInput
      id="body-hipCm"
      label="Hip circumference (cm) — women only"
      min={60}
      max={200}
      step={0.5}
      bind:value={s.hipCm}
    />
  </Field>
</Fieldset>
