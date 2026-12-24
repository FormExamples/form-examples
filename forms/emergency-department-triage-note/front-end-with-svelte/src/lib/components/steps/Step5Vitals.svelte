<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { triage } from '#lib/engine/ed-triage-grader.js';
  import { news2Text, subscoreColor } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const v = assessment.data.vitals;
  const result = $derived(triage(assessment.data));
  const aggregate = $derived(result.news2Total);
  const acvpuOptions = [
    { value: 'A', label: 'Alert' },
    { value: 'C', label: 'New confusion' },
    { value: 'V', label: 'Responds to Voice' },
    { value: 'P', label: 'Responds to Pain' },
    { value: 'U', label: 'Unresponsive' }
  ];
</script>

<Fieldset legend="Step 5 of 8 — Triage vital signs">
  <p class="hint">
    Triage observations. From the age of 16 these feed the supporting NEWS2 aggregate. A category of
    Standard or Non-urgent needs all of them.
  </p>

  <Field label="Respiratory rate (breaths/min)" inputId="vitals-respiratoryRate">
    <NumberInput
      id="vitals-respiratoryRate"
      label="Respiratory rate"
      min={0}
      max={80}
      step={1}
      bind:value={v.respiratoryRate}
    />
  </Field>

  <Field label="Oxygen saturation SpO2 (%)" inputId="vitals-spo2">
    <NumberInput
      id="vitals-spo2"
      label="Oxygen saturation"
      min={50}
      max={100}
      step={1}
      bind:value={v.spo2}
    />
  </Field>

  <Field label="Air or supplemental oxygen?">
    <RadioGroup label="Air or supplemental oxygen?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vitals-onOxygen"
          value="air"
          bind:group={v.onOxygen}
        />
        Air
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="vitals-onOxygen"
          value="oxygen"
          bind:group={v.onOxygen}
        />
        Supplemental oxygen
      </label>
    </RadioGroup>
  </Field>

  <Field label="Systolic blood pressure (mmHg)" inputId="vitals-systolicBp">
    <NumberInput
      id="vitals-systolicBp"
      label="Systolic blood pressure"
      min={40}
      max={300}
      step={1}
      bind:value={v.systolicBp}
    />
  </Field>

  <Field label="Pulse (beats/min)" inputId="vitals-pulse">
    <NumberInput id="vitals-pulse" label="Pulse" min={20} max={250} step={1} bind:value={v.pulse} />
  </Field>

  <Field
    label="Consciousness (ACVPU)"
    description="Only &quot;Alert&quot; is normal; new confusion, voice, pain, or unresponsive escalate the category."
  >
    <RadioGroup label="Consciousness (ACVPU)">
      {#each acvpuOptions as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="vitals-consciousnessAcvpu"
            value={opt.value}
            bind:group={v.consciousnessAcvpu}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>

  <Field label="Temperature (°C)" inputId="vitals-temperature">
    <NumberInput
      id="vitals-temperature"
      label="Temperature"
      min={25}
      max={45}
      step={0.1}
      bind:value={v.temperature}
    />
  </Field>

  <Field
    label="Glasgow Coma Scale (optional)"
    description="Optional (3-15). 8 or less is Immediate; 9 to 14 is Very urgent."
    inputId="vitals-glasgowComaScale"
  >
    <NumberInput
      id="vitals-glasgowComaScale"
      aria-describedby="vitals-glasgowComaScale-desc"
      label="Glasgow Coma Scale"
      min={3}
      max={15}
      step={1}
      bind:value={v.glasgowComaScale}
    />
  </Field>

  <Field label="Supporting NEWS2 aggregate">
    <span
      class="inline-block rounded-full border px-3 py-1 text-sm font-bold {subscoreColor(
        aggregate === null
          ? null
          : aggregate === 0
            ? 0
            : aggregate >= 7
              ? 3
              : aggregate >= 5
                ? 2
                : 1
      )}"
    >
      {news2Text(result)}
    </span>
    <span class="ml-2 text-xs text-base-content/60">
      (&ge; 7 or any single parameter 3 escalates to at least Very urgent; 5-6 to at least Urgent)
    </span>
  </Field>
</Fieldset>
