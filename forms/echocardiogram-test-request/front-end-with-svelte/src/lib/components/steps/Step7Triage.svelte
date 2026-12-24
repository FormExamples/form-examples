<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { DateInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const d = request.data.triage;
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
      bind:value={d.urgency}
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
    description="Date by which the patient should be scanned."
  >
    <DateInput
      id="requestedByDate"
      aria-describedby="requestedByDate-desc"
      label="Requested-by date"
      bind:value={d.requestedByDate}
    />
  </Field>

  <Field label="Care setting" inputId="setting">
    <Select id="setting" label="Care setting" bind:value={d.setting}>
      <option value="">Select…</option>
      <option value="outpatient">Outpatient</option>
      <option value="inpatient">Inpatient</option>
      <option value="community">Community</option>
      <option value="emergency">Emergency</option>
    </Select>
  </Field>

  <Field label="Notes" inputId="notes">
    <TextAreaInput
      autoResize
      id="notes"
      label="Notes"
      rows={3}
      placeholder="Free-text notes accompanying the request…"
      bind:value={d.notes}
    />
  </Field>
</Fieldset>
