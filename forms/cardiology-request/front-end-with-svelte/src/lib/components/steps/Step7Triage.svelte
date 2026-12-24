<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import { requestStore } from '#lib/stores/result.svelte.js';

  let d = $derived(requestStore.data);
</script>

<Fieldset legend="7. Triage">
  <p class="hint">The requested urgency, the requested-by date, and the care setting.</p>

  <Field
    label="Requested urgency"
    inputId="urgency"
    description="The engine may escalate this if a red flag is present, but will not lower it."
  >
    <Select
      id="urgency"
      aria-describedby="urgency-desc"
      label="Requested urgency"
      bind:value={d.triage.urgency}
    >
      <option value="">Select…</option>
      <option value="routine">Routine</option>
      <option value="urgent">Urgent</option>
      <option value="emergency">Emergency</option>
    </Select>
  </Field>

  <Field
    label="Requested-by date"
    inputId="requestedByDate"
    description="Date by which the patient should be seen."
  >
    <DateInput
      id="requestedByDate"
      aria-describedby="requestedByDate-desc"
      label="Requested-by date"
      bind:value={d.triage.requestedByDate}
    />
  </Field>

  <Field label="Care setting" inputId="setting">
    <Select id="setting" label="Care setting" bind:value={d.request.setting}>
      <option value="">Select…</option>
      <option value="outpatient">Outpatient</option>
      <option value="inpatient">Inpatient</option>
      <option value="community">Community</option>
      <option value="emergency">Emergency</option>
    </Select>
  </Field>

  <Field label="Referring site / practice / ward" inputId="siteName">
    <TextInput
      id="siteName"
      label="Referring site / practice / ward"
      placeholder="e.g. Headington Medical Practice"
      bind:value={d.clinician.siteName}
    />
  </Field>
</Fieldset>
