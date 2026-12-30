<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.context;
</script>

<Fieldset legend="Step 1 of 5 — Assessment context">
  <p class="hint">Clinician details, assessment date/time, and care setting.</p>

  <Field label="Clinician name" required inputId="context-clinicianName">
    <TextInput
      id="context-clinicianName"
      label="Clinician name"
      placeholder="e.g. Dr A. Khan"
      required
      bind:value={s.clinicianName}
    />
  </Field>

  <Field label="Clinician role" required inputId="context-clinicianRole">
    <Select id="context-clinicianRole" label="Clinician role" required bind:value={s.clinicianRole}>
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
      <option value="outpatient-clinic">Outpatient / Primary Care</option>
      <option value="hospital-discharge">Hospital / Inpatient</option>
      <option value="skilled-nursing">Skilled nursing / long-term care</option>
      <option value="palliative-hospice">Palliative care / hospice</option>
    </Select>
  </Field>
</Fieldset>
