<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.context;
</script>

<Fieldset legend="Step 1 of 7 — Assessor &amp; context">
  <p class="hint">Decision-maker details and care setting.</p>

  <Field label="Assessor name" required inputId="context-clinicianName">
    <TextInput
      id="context-clinicianName"
      label="Assessor name"
      placeholder="e.g. Dr M. Okafor"
      required
      bind:value={s.clinicianName}
    />
  </Field>

  <Field label="Assessor role" required inputId="context-clinicianRole">
    <Select id="context-clinicianRole" label="Assessor role" required bind:value={s.clinicianRole}>
      <option value="">— Select —</option>
      <option value="doctor">Doctor</option>
      <option value="nurse-practitioner">Nurse practitioner</option>
      <option value="physician-associate">Physician associate</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Date and time" inputId="context-assessedAt">
    <TextInput
      id="context-assessedAt"
      label="Date and time"
      type="datetime-local"
      class="date-input"
      bind:value={s.assessedAt}
    />
  </Field>

  <Field label="Care setting" required inputId="context-careSetting">
    <Select id="context-careSetting" label="Care setting" required bind:value={s.careSetting}>
      <option value="">— Select —</option>
      <option value="acute-ward">Acute inpatient ward</option>
      <option value="outpatient">Outpatient clinic</option>
      <option value="primary-care">Primary care</option>
      <option value="community">Community / care home</option>
      <option value="emergency-department">Emergency department</option>
    </Select>
  </Field>
</Fieldset>
