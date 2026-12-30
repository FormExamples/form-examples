<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.identification;
</script>

<Fieldset legend="Step 2 of 4 — Patient identification">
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

  <Field label="Suspected drug / vaccine" inputId="identification-suspectedDrug">
    <TextInput
      id="identification-suspectedDrug"
      label="Suspected drug / vaccine"
      placeholder="e.g. Amoxicillin 500 mg"
      bind:value={s.suspectedDrug}
    />
  </Field>

  <Field label="ICH E2A seriousness criterion" inputId="identification-seriousness">
    <Select
      id="identification-seriousness"
      label="ICH E2A seriousness criterion"
      bind:value={s.seriousness}
    >
      <option value="">— Select —</option>
      <option value="non-serious">Non-serious</option>
      <option value="hospitalisation">Caused or prolonged hospitalization</option>
      <option value="life-threatening">Life-threatening</option>
      <option value="fatal">Fatal</option>
      <option value="disability">Persistent or significant disability</option>
      <option value="congenital-anomaly">Congenital anomaly</option>
    </Select>
  </Field>
</Fieldset>
