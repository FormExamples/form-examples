<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.noids;
</script>

<Fieldset legend="Step 3 of 4 — UKHSA NOIDS statutory triage">
  <p class="hint">Notify on clinical suspicion — do NOT wait for laboratory confirmation.</p>

  <Field label="Suspected notifiable disease category" inputId="noids-diseaseUrgency">
    <Select
      id="noids-diseaseUrgency"
      label="Suspected notifiable disease category"
      bind:value={s.diseaseUrgency}
    >
      <option value="">— Select —</option>
      <option value="not-notifiable">Not a Schedule 1 notifiable disease</option>
      <option value="routine-3-day">
        Routine notifiable (scarlet fever, TB, mumps, whooping cough, malaria — 3 days)
      </option>
      <option value="urgent-phone">
        URGENT notifiable (measles, meningococcal disease, meningitis, VHF, cholera, diphtheria —
        phone NOW)
      </option>
    </Select>
  </Field>

  <Field
    label="High-risk transmission setting (school/nursery, food handler, care home, healthcare)?"
  >
    <RadioGroup
      label="High-risk transmission setting (school/nursery, food handler, care home, healthcare)?"
    >
      <label>
        <input
          type="radio"
          class="radio-input"
          name="noids-highRiskSetting"
          value="no"
          bind:group={s.highRiskSetting}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="noids-highRiskSetting"
          value="yes"
          bind:group={s.highRiskSetting}
        />
        Yes
      </label>
    </RadioGroup>
  </Field>

  <Field label="Appropriate IPC isolation &amp; PPE implemented?">
    <RadioGroup label="Appropriate IPC isolation &amp; PPE implemented?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="noids-isolationImplemented"
          value="yes"
          bind:group={s.isolationImplemented}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="noids-isolationImplemented"
          value="no"
          bind:group={s.isolationImplemented}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
