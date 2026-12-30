<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.gas;
</script>

<Fieldset legend="Step 3 of 4 — Blood gas &amp; inspired oxygen inputs">
  <p class="hint">
    1 kPa = 7.5 mmHg (e.g. PaO2 12 kPa = 90 mmHg, PaCO2 5.3 kPa = 40 mmHg). Assumes sea level (760
    mmHg).
  </p>

  <Field label="Age (years)" inputId="gas-ageYears">
    <NumberInput
      id="gas-ageYears"
      label="Age (years)"
      min={1}
      max={120}
      step={1}
      bind:value={s.ageYears}
    />
  </Field>

  <Field label="Inspired oxygen FiO2 (%; room air = 21)" inputId="gas-fio2Percent">
    <NumberInput
      id="gas-fio2Percent"
      label="Inspired oxygen FiO2 (%; room air = 21)"
      min={21}
      max={100}
      step={1}
      bind:value={s.fio2Percent}
    />
  </Field>

  <Field label="Arterial PaO2 (mmHg)" inputId="gas-pao2MmHg">
    <NumberInput
      id="gas-pao2MmHg"
      label="Arterial PaO2 (mmHg)"
      min={20}
      max={600}
      step={1}
      bind:value={s.pao2MmHg}
    />
  </Field>

  <Field label="Arterial PaCO2 (mmHg)" inputId="gas-paco2MmHg">
    <NumberInput
      id="gas-paco2MmHg"
      label="Arterial PaCO2 (mmHg)"
      min={10}
      max={130}
      step={1}
      bind:value={s.paco2MmHg}
    />
  </Field>
</Fieldset>
