<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { featureStateLabel } from '#lib/engine/utils.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const f = assessment.data.feature1;
  const presentAbsent = [
    { value: 'present', label: 'Present' },
    { value: 'absent', label: 'Absent' }
  ];
  const pillColor = $derived(
    f.acuteOnsetFluctuating === 'present'
      ? 'bg-error text-error-content border-error'
      : 'bg-base-300 text-base-content border-base-300'
  );
</script>

<Fieldset legend="Step 3 of 8 — Feature 1: acute onset and fluctuating course">
  <p class="hint">
    Positive when there is an acute change in mental status from baseline AND the abnormal behaviour
    fluctuates during the day.
  </p>

  <Field
    label="Is feature 1 (acute onset and fluctuating course) present?"
    description="Usually established from a family member, carer, or nurse who knows the patient's baseline."
  >
    <RadioGroup label="Is feature 1 (acute onset and fluctuating course) present?">
      {#each presentAbsent as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="feature1-acuteOnsetFluctuating"
            value={opt.value}
            bind:group={f.acuteOnsetFluctuating}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>

  <Field label="Onset timing of the change" inputId="feature1-onsetTiming">
    <Select id="feature1-onsetTiming" label="Onset timing of the change" bind:value={f.onsetTiming}>
      <option value="">— Select —</option>
      <option value="hours">Hours</option>
      <option value="days">Days</option>
      <option value="weeks">Weeks</option>
      <option value="unknown">Unknown</option>
    </Select>
  </Field>

  <Field label="Feature 1 status">
    <span class="inline-block rounded-full border px-3 py-1 text-sm font-bold {pillColor}">
      {featureStateLabel(f.acuteOnsetFluctuating)}
    </span>
  </Field>
</Fieldset>
