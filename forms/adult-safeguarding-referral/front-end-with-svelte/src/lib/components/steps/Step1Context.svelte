<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { TextInput } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.context;
</script>

<Fieldset legend="Step 1 of 6 — Referrer details">
  <p class="hint">Details of the professional raising the safeguarding concern.</p>

  <Field label="Referrer name" required inputId="context-clinicianName">
    <TextInput
      id="context-clinicianName"
      label="Referrer name"
      required
      bind:value={s.clinicianName}
    />
  </Field>

  <Field label="Role" required inputId="context-clinicianRole">
    <Select id="context-clinicianRole" label="Role" required bind:value={s.clinicianRole}>
      <option value="">— Select —</option>
      <option value="doctor">Doctor</option>
      <option value="nurse-practitioner">Nurse / Safeguarding Lead</option>
      <option value="physician-associate">Physician associate</option>
      <option value="other">Social worker / Other</option>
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

  <Field label="Setting" required inputId="context-careSetting">
    <Select id="context-careSetting" label="Setting" required bind:value={s.careSetting}>
      <option value="">— Select —</option>
      <option value="acute-hospital">Acute hospital</option>
      <option value="primary-care">Primary care</option>
      <option value="community">Community / home</option>
      <option value="care-home">Care home</option>
      <option value="other">Other</option>
    </Select>
  </Field>
</Fieldset>
