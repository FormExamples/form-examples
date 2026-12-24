<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const c = assessment.data.context;
</script>

<Fieldset legend="Step 1 of 7 — Assessment context">
  <p class="hint">
    Who is assessing the patient, when, and where. The assessment time is used with the time of
    injury to offset the first-8-h resuscitation window.
  </p>

  <Field label="Assessing clinician name" required inputId="context-clinicianName">
    <TextInput
      id="context-clinicianName"
      label="Assessing clinician name"
      placeholder="e.g. Dr G. Osei"
      required
      bind:value={c.clinicianName}
    />
  </Field>

  <Field label="Clinician role" required inputId="context-clinicianRole">
    <Select id="context-clinicianRole" label="Clinician role" required bind:value={c.clinicianRole}>
      <option value="">— Select —</option>
      <option value="doctor">Doctor</option>
      <option value="nurse">Nurse</option>
      <option value="paramedic">Paramedic</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Date and time of assessment" inputId="context-assessedAt">
    <TextInput
      id="context-assessedAt"
      label="Date and time of assessment"
      type="datetime-local"
      class="date-input"
      bind:value={c.assessedAt}
    />
  </Field>

  <Field label="Care setting" required inputId="context-careSetting">
    <Select id="context-careSetting" label="Care setting" required bind:value={c.careSetting}>
      <option value="">— Select —</option>
      <option value="emergency-department">Emergency department</option>
      <option value="burns-unit">Burns unit</option>
      <option value="intensive-care">Intensive care</option>
      <option value="retrieval">Retrieval / transfer</option>
      <option value="other">Other</option>
    </Select>
  </Field>
</Fieldset>
