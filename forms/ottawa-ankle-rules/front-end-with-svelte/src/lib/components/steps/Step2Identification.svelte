<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const p = assessment.data.identification;
</script>

<Fieldset legend="Step 2 of 8 — Patient identification">
  <p class="hint">
    Local identifier, age, and sex. The rule is validated for adults (18 years or over); a younger
    age raises an applicability flag.
  </p>

  <Field label="Patient identifier" required inputId="identification-patientIdentifier">
    <TextInput
      id="identification-patientIdentifier"
      label="Patient identifier"
      placeholder="e.g. ED-204817 or hospital MRN"
      required
      bind:value={p.patientIdentifier}
    />
  </Field>

  <Field label="Age (years)" inputId="identification-ageYears">
    <NumberInput
      id="identification-ageYears"
      label="Age (years)"
      min={0}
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
      <option value="intersex">Intersex</option>
      <option value="unknown">Unknown</option>
    </Select>
  </Field>
</Fieldset>
