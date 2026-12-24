<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const p = assessment.data.identification;
</script>

<Fieldset legend="Step 2 of 4 — Patient identification">
  <p class="hint">
    Local identifier, age, and sex. Age drives the age-decay term and sex selects the kappa, alpha,
    and female-multiplier constants. The equation assumes adult physiology (&ge; 18 years).
  </p>

  <Field label="Patient identifier" required inputId="identification-patientIdentifier">
    <TextInput
      id="identification-patientIdentifier"
      label="Patient identifier"
      placeholder="e.g. GP-100482 or hospital MRN"
      required
      bind:value={p.patientIdentifier}
    />
  </Field>

  <Field
    label="Age (years)"
    description="Whole years; the CKD-EPI 2021 equation is validated in adults."
    inputId="identification-ageYears"
  >
    <NumberInput
      id="identification-ageYears"
      aria-describedby="identification-ageYears-desc"
      label="Age in years"
      min={18}
      max={120}
      step={1}
      bind:value={p.ageYears}
    />
  </Field>

  <Field label="Sex" required inputId="identification-sex">
    <Select id="identification-sex" label="Sex" required bind:value={p.sex}>
      <option value="">— Select —</option>
      <option value="female">Female</option>
      <option value="male">Male</option>
    </Select>
  </Field>
</Fieldset>
