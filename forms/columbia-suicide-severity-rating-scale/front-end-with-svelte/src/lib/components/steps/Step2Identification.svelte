<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const i = assessment.data.identification;
</script>

<Fieldset legend="Step 2 of 8 — Patient identification">
  <p class="hint">Local identifier, age band, and sex.</p>

  <Field label="Patient identifier" required inputId="identification-patientIdentifier">
    <TextInput
      id="identification-patientIdentifier"
      label="Patient identifier"
      placeholder="e.g. local MRN or case number"
      required
      bind:value={i.patientIdentifier}
    />
  </Field>

  <Field label="Age band" required inputId="identification-ageBand">
    <Select id="identification-ageBand" label="Age band" required bind:value={i.ageBand}>
      <option value="">— Select —</option>
      <option value="adolescent">Adolescent</option>
      <option value="adult">Adult</option>
    </Select>
  </Field>

  <Field label="Sex" required inputId="identification-sex">
    <Select id="identification-sex" label="Sex" required bind:value={i.sex}>
      <option value="">— Select —</option>
      <option value="female">Female</option>
      <option value="male">Male</option>
      <option value="intersex">Intersex</option>
      <option value="unknown">Unknown</option>
    </Select>
  </Field>
</Fieldset>
