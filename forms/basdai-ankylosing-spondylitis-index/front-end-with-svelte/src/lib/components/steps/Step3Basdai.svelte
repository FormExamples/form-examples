<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';

  const s = assessment.data.basdai;
</script>

<Fieldset legend="Step 3 of 4 — BASDAI 6 numeric rating items (0–10, past week)">
  <p class="hint">
    Rate each item from 0 (none) to 10 (very severe; Q6: 0 = 0 hrs, 5 = 1 hr, 10 = &gt;=2 hrs).
  </p>

  <Field label="1. Overall level of fatigue / tiredness (0–10)" inputId="basdai-q1Fatigue">
    <NumberInput
      id="basdai-q1Fatigue"
      label="1. Overall level of fatigue / tiredness (0–10)"
      min={0}
      max={10}
      step={0.5}
      bind:value={s.q1Fatigue}
    />
  </Field>

  <Field label="2. Overall level of neck, back, or hip pain (0–10)" inputId="basdai-q2SpinalPain">
    <NumberInput
      id="basdai-q2SpinalPain"
      label="2. Overall level of neck, back, or hip pain (0–10)"
      min={0}
      max={10}
      step={0.5}
      bind:value={s.q2SpinalPain}
    />
  </Field>

  <Field
    label="3. Overall level of pain/swelling in joints other than neck/back/hips (0–10)"
    inputId="basdai-q3PeripheralPain"
  >
    <NumberInput
      id="basdai-q3PeripheralPain"
      label="3. Overall level of pain/swelling in joints other than neck/back/hips (0–10)"
      min={0}
      max={10}
      step={0.5}
      bind:value={s.q3PeripheralPain}
    />
  </Field>

  <Field
    label="4. Overall level of discomfort from areas tender to touch/pressure (0–10)"
    inputId="basdai-q4Enthesitis"
  >
    <NumberInput
      id="basdai-q4Enthesitis"
      label="4. Overall level of discomfort from areas tender to touch/pressure (0–10)"
      min={0}
      max={10}
      step={0.5}
      bind:value={s.q4Enthesitis}
    />
  </Field>

  <Field
    label="5. Overall level of morning stiffness from waking (0–10)"
    inputId="basdai-q5StiffnessSeverity"
  >
    <NumberInput
      id="basdai-q5StiffnessSeverity"
      label="5. Overall level of morning stiffness from waking (0–10)"
      min={0}
      max={10}
      step={0.5}
      bind:value={s.q5StiffnessSeverity}
    />
  </Field>

  <Field
    label="6. Duration of morning stiffness (0 = 0h, 5 = 1h, 10 = &gt;=2h)"
    inputId="basdai-q6StiffnessDuration"
  >
    <NumberInput
      id="basdai-q6StiffnessDuration"
      label="6. Duration of morning stiffness (0 = 0h, 5 = 1h, 10 = &gt;=2h)"
      min={0}
      max={10}
      step={0.5}
      bind:value={s.q6StiffnessDuration}
    />
  </Field>
</Fieldset>
