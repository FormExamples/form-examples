<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.neonate;
</script>

<Fieldset legend="Step 3 of 4 — Birth &amp; current newborn weights (grams)">
  <p class="hint">Weigh naked on calibrated digital neonatal scales (1 kg = 1,000 g).</p>

  <Field label="Birth weight (grams)" inputId="neonate-birthWeightGrams">
    <NumberInput
      id="neonate-birthWeightGrams"
      label="Birth weight (grams)"
      min={400}
      max={6500}
      step={10}
      bind:value={s.birthWeightGrams}
    />
  </Field>

  <Field label="Current weight (grams)" inputId="neonate-currentWeightGrams">
    <NumberInput
      id="neonate-currentWeightGrams"
      label="Current weight (grams)"
      min={400}
      max={8000}
      step={10}
      bind:value={s.currentWeightGrams}
    />
  </Field>

  <Field label="Postnatal age (days)" inputId="neonate-postnatalAgeDays">
    <NumberInput
      id="neonate-postnatalAgeDays"
      label="Postnatal age (days)"
      min={0}
      max={42}
      step={1}
      bind:value={s.postnatalAgeDays}
    />
  </Field>
</Fieldset>
