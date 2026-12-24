<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const p = $state(assessment.data.identification);
</script>

<Fieldset legend="Step 2 of 6 — Patient identification">
  <p class="hint">
    Local identifier, age band, and sex. AUDIT-C is for adults (&ge; 16 years); sex selects the Q3
    heavy-episode threshold (&ge; 6 units female, &ge; 8 units male).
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

  <Field label="Age band" required inputId="identification-ageBand">
    <Select id="identification-ageBand" label="Age band" required bind:value={p.ageBand}>
      <option value="">— Select —</option>
      <option value="16-24">16-24</option>
      <option value="25-39">25-39</option>
      <option value="40-59">40-59</option>
      <option value="60-74">60-74</option>
      <option value="75-plus">75 and over</option>
    </Select>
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
