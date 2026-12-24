<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup, TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const m = assessment.data.medicalHistory;

  const yn = [
    { key: 'hasDiabetes', label: 'Has diabetes?' },
    { key: 'hasPriorChd', label: 'Has prior coronary heart disease?' },
    { key: 'hasPeripheralVascularDisease', label: 'Has peripheral vascular disease?' },
    { key: 'hasCerebrovascularDisease', label: 'Has cerebrovascular disease?' },
    { key: 'hasHeartFailure', label: 'Has heart failure?' },
    { key: 'hasAtrialFibrillation', label: 'Has atrial fibrillation?' }
  ] as const;
</script>

<Fieldset legend="Step 6 \u2014 Medical history">
  <p class="hint">
    The Framingham score targets patients without diabetes or prior CHD; flag any pre-existing
    conditions.
  </p>

  {#each yn as item (item.key)}
    <Field label={item.label}>
      <RadioGroup label={item.label}>
        <label>
          <input
            class="radio-input"
            type="radio"
            name={item.key}
            value="yes"
            bind:group={m[item.key]}
          /> Yes
        </label>
        <label>
          <input
            class="radio-input"
            type="radio"
            name={item.key}
            value="no"
            bind:group={m[item.key]}
          /> No
        </label>
      </RadioGroup>
    </Field>
  {/each}

  <Field label="Other conditions" inputId="step-6-otherConditions">
    <TextAreaInput
      autoResize
      id="step-6-otherConditions"
      label="Other conditions"
      rows={3}
      bind:value={m.otherConditions}
    />
  </Field>
</Fieldset>
