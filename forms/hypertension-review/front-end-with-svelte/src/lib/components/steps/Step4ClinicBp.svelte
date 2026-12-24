<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const c = assessment.data.clinicBp;
</script>

<Fieldset legend="Step 4 of 12 — Clinic blood pressure">
  <p class="hint">Best of repeated seated clinic readings (mmHg).</p>

  <Field
    label="Clinic systolic (mmHg)"
    description="180 mmHg or above raises a severe-hypertension flag."
    inputId="clinicBp-clinicSystolic"
  >
    <NumberInput
      id="clinicBp-clinicSystolic"
      aria-describedby="clinicBp-clinicSystolic-desc"
      label="Clinic systolic (mmHg)"
      min={50}
      max={300}
      step={1}
      placeholder="e.g. 148"
      bind:value={c.clinicSystolic}
    />
  </Field>

  <Field
    label="Clinic diastolic (mmHg)"
    description="120 mmHg or above raises a severe-hypertension flag."
    inputId="clinicBp-clinicDiastolic"
  >
    <NumberInput
      id="clinicBp-clinicDiastolic"
      aria-describedby="clinicBp-clinicDiastolic-desc"
      label="Clinic diastolic (mmHg)"
      min={30}
      max={200}
      step={1}
      placeholder="e.g. 92"
      bind:value={c.clinicDiastolic}
    />
  </Field>

  <Field
    label="Symptomatic postural drop (20 mmHg systolic or more)"
    description="Yes raises a postural-drop flag."
    inputId="clinicBp-posturalDrop"
  >
    <Select
      id="clinicBp-posturalDrop"
      aria-describedby="clinicBp-posturalDrop-desc"
      label="Symptomatic postural drop (20 mmHg systolic or more)"
      bind:value={c.posturalDrop}
    >
      <option value="">— Select —</option>
      <option value="yes">Yes</option>
      <option value="no">No</option>
    </Select>
  </Field>
</Fieldset>
