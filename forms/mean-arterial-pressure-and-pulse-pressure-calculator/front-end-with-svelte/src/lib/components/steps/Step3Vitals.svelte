<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.vitals;
</script>

<Fieldset legend="Step 3 of 4 — Blood pressure &amp; heart rate">
  <p class="hint">Enter current systolic BP, diastolic BP (mmHg), and heart rate (bpm).</p>

  <Field label="Systolic blood pressure (mmHg)" inputId="vitals-systolicBpMmHg">
    <NumberInput
      id="vitals-systolicBpMmHg"
      label="Systolic blood pressure (mmHg)"
      min={40}
      max={280}
      step={1}
      bind:value={s.systolicBpMmHg}
    />
  </Field>

  <Field label="Diastolic blood pressure (mmHg)" inputId="vitals-diastolicBpMmHg">
    <NumberInput
      id="vitals-diastolicBpMmHg"
      label="Diastolic blood pressure (mmHg)"
      min={20}
      max={180}
      step={1}
      bind:value={s.diastolicBpMmHg}
    />
  </Field>

  <Field label="Heart rate (bpm)" inputId="vitals-heartRateBpm">
    <NumberInput
      id="vitals-heartRateBpm"
      label="Heart rate (bpm)"
      min={25}
      max={240}
      step={1}
      bind:value={s.heartRateBpm}
    />
  </Field>
</Fieldset>
