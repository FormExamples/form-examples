<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.preterm;
</script>

<Fieldset legend="Step 3 of 4 — Chronological age &amp; birth gestation">
  <p class="hint">Routine vaccinations ALWAYS follow chronological age, never corrected age.</p>

  <Field label="Chronological age since birth (weeks)" inputId="preterm-chronologicalAgeWeeks">
    <NumberInput
      id="preterm-chronologicalAgeWeeks"
      label="Chronological age since birth (weeks)"
      min={0}
      max={156}
      step={1}
      bind:value={s.chronologicalAgeWeeks}
    />
  </Field>

  <Field label="Gestational age at birth (completed weeks)" inputId="preterm-gestationAtBirthWeeks">
    <NumberInput
      id="preterm-gestationAtBirthWeeks"
      label="Gestational age at birth (completed weeks)"
      min={22}
      max={42}
      step={1}
      bind:value={s.gestationAtBirthWeeks}
    />
  </Field>
</Fieldset>
