<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.context;
</script>

<Fieldset legend="Step 1 of 6 — Assessment context">
  <p class="hint">Clinician details, time of observation, and maternity setting.</p>

  <Field label="Clinician name" required inputId="context-clinicianName">
    <TextInput
      id="context-clinicianName"
      label="Clinician name"
      placeholder="e.g. Midwife A. Patel"
      required
      bind:value={s.clinicianName}
    />
  </Field>

  <Field label="Clinician role" required inputId="context-clinicianRole">
    <Select id="context-clinicianRole" label="Clinician role" required bind:value={s.clinicianRole}>
      <option value="">— Select —</option>
      <option value="midwife">Midwife</option>
      <option value="doctor">Doctor / Obstetrician</option>
      <option value="nurse-practitioner">Nurse practitioner</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Date and time of observation" inputId="context-assessedAt">
    <TextInput
      id="context-assessedAt"
      label="Date and time of observation"
      type="datetime-local"
      class="date-input"
      bind:value={s.assessedAt}
    />
  </Field>

  <Field label="Maternity setting" required inputId="context-careSetting">
    <Select id="context-careSetting" label="Maternity setting" required bind:value={s.careSetting}>
      <option value="">— Select —</option>
      <option value="antenatal-ward">Antenatal ward</option>
      <option value="labour-ward">Labour ward / delivery suite</option>
      <option value="postnatal-ward">Postnatal ward</option>
      <option value="maternity-triage">Maternity triage</option>
      <option value="community">Community / home</option>
    </Select>
  </Field>
</Fieldset>
