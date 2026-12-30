<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.obs;
</script>

<Fieldset legend="Step 3 of 6 — Vital signs">
  <p class="hint">Enter current maternal physiological observations.</p>

  <Field label="Respiratory rate (breaths/min)" inputId="obs-respiratoryRate">
    <NumberInput
      id="obs-respiratoryRate"
      label="Respiratory rate (breaths/min)"
      min={4}
      max={60}
      step={1}
      bind:value={s.respiratoryRate}
    />
  </Field>

  <Field label="Oxygen saturation SpO2 (%)" inputId="obs-oxygenSaturation">
    <NumberInput
      id="obs-oxygenSaturation"
      label="Oxygen saturation SpO2 (%)"
      min={50}
      max={100}
      step={1}
      bind:value={s.oxygenSaturation}
    />
  </Field>

  <Field label="Temperature (°C)" inputId="obs-temperatureC">
    <NumberInput
      id="obs-temperatureC"
      label="Temperature (°C)"
      min={32}
      max={43}
      step={0.1}
      bind:value={s.temperatureC}
    />
  </Field>

  <Field label="Heart rate (beats/min)" inputId="obs-heartRate">
    <NumberInput
      id="obs-heartRate"
      label="Heart rate (beats/min)"
      min={25}
      max={220}
      step={1}
      bind:value={s.heartRate}
    />
  </Field>

  <Field label="Systolic blood pressure (mmHg)" inputId="obs-systolicBp">
    <NumberInput
      id="obs-systolicBp"
      label="Systolic blood pressure (mmHg)"
      min={50}
      max={260}
      step={1}
      bind:value={s.systolicBp}
    />
  </Field>

  <Field label="Diastolic blood pressure (mmHg)" inputId="obs-diastolicBp">
    <NumberInput
      id="obs-diastolicBp"
      label="Diastolic blood pressure (mmHg)"
      min={30}
      max={160}
      step={1}
      bind:value={s.diastolicBp}
    />
  </Field>
</Fieldset>
