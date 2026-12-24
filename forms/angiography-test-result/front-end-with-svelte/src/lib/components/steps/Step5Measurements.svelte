<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import { CheckboxGroup, CheckboxInput } from '@lilydesignsystem/svelte-headless';
  import { resultStore } from '#lib/stores/result.svelte.js';

  const d = $state(resultStore.data);
</script>

<Fieldset legend="5. Measurements">
  <p class="hint">Maximum stenosis and whether an intervention was performed.</p>

  <Field
    label="Maximum stenosis (%)"
    inputId="maxStenosisPercent"
    description="Maximum arterial luminal stenosis (0–100), e.g. NASCET-style diameter reduction."
  >
    <NumberInput
      id="maxStenosisPercent"
      aria-describedby="maxStenosisPercent-desc"
      label="Maximum stenosis (%)"
      min={0}
      max={100}
      step={0.1}
      bind:value={d.maxStenosisPercent}
    />
  </Field>

  <Field label="Intervention performed">
    <CheckboxGroup label="Intervention performed">
      <label>
        <CheckboxInput
          label="Intervention performed during the study (angioplasty, stent, embolisation)"
          bind:checked={d.interventionPerformed}
        /> Intervention performed during the study (angioplasty, stent, embolisation)
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
