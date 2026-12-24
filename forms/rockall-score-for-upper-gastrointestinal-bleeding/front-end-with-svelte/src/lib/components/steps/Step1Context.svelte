<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const c = assessment.data.context;
</script>

<Fieldset legend="Step 1 of 6 — Assessment context">
  <p class="hint">Who is assessing the patient, when, where, and the presenting complaint.</p>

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
      <option value="gastroenterologist">Gastroenterologist</option>
      <option value="endoscopist">Endoscopist</option>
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
      <option value="ward">Acute / gastroenterology ward</option>
      <option value="endoscopy-unit">Endoscopy unit</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field
    label="Presenting complaint"
    description="e.g. haematemesis, melaena, coffee-ground vomiting."
    inputId="context-presentingComplaint"
  >
    <TextAreaInput
      autoResize
      id="context-presentingComplaint"
      aria-describedby="context-presentingComplaint-desc"
      label="Presenting complaint"
      rows={2}
      placeholder="Brief description of the presenting upper GI bleed."
      bind:value={c.presentingComplaint}
    />
  </Field>
</Fieldset>
