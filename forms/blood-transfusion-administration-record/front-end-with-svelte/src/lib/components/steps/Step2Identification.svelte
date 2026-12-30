<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.identification;
</script>

<Fieldset legend="Step 2 of 5 — Patient identification">
  <p class="hint">Local patient identifier and relevant baseline demographics.</p>

  <Field label="Patient identifier" required inputId="identification-patientIdentifier">
    <TextInput
      id="identification-patientIdentifier"
      label="Patient identifier"
      placeholder="e.g. NHS-1001"
      required
      bind:value={s.patientIdentifier}
    />
  </Field>

  <Field label="Blood component" inputId="identification-componentType">
    <Select id="identification-componentType" label="Blood component" bind:value={s.componentType}>
      <option value="">— Select —</option>
      <option value="red-cells">Red blood cells</option>
      <option value="platelets">Platelets</option>
      <option value="ffp">Fresh frozen plasma (FFP)</option>
      <option value="cryoprecipitate">Cryoprecipitate</option>
    </Select>
  </Field>

  <Field label="Unit donation / ISBT-128 number" inputId="identification-unitDonationNumber">
    <TextInput
      id="identification-unitDonationNumber"
      label="Unit donation / ISBT-128 number"
      placeholder="e.g. G051226123456"
      bind:value={s.unitDonationNumber}
    />
  </Field>
</Fieldset>
