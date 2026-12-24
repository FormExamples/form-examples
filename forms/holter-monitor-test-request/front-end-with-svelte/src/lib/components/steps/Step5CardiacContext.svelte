<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { CheckboxGroup, CheckboxInput, TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { request } from '#lib/stores/request.svelte.js';

  const k = request.data.cardiac;
</script>

<Fieldset legend="5. Cardiac Context and Red Flags">
  <p class="hint">Known arrhythmia, recent stroke / TIA, and relevant medications.</p>

  <Field
    label="Known arrhythmia"
    inputId="knownArrhythmia"
    description="Any documented or suspected arrhythmia."
  >
    <Select
      id="knownArrhythmia"
      aria-describedby="knownArrhythmia-desc"
      label="Known arrhythmia"
      bind:value={k.knownArrhythmia}
    >
      <option value="">Select…</option>
      <option value="none">None</option>
      <option value="atrial-fibrillation">Atrial fibrillation</option>
      <option value="svt">Supraventricular tachycardia</option>
      <option value="vt">Ventricular tachycardia</option>
      <option value="heart-block">Heart block</option>
      <option value="other">Other</option>
    </Select>
  </Field>

  <Field label="Red flags">
    <CheckboxGroup label="Red flags">
      <label>
        <CheckboxInput label="Recent stroke / TIA" bind:checked={k.recentStrokeTia} /> Recent stroke /
        TIA
      </label>
    </CheckboxGroup>
  </Field>

  <Field label="Relevant medications" inputId="relevantMedications">
    <TextAreaInput
      autoResize
      id="relevantMedications"
      label="Relevant medications"
      rows={3}
      placeholder="e.g. beta-blockers, anticoagulants, antiarrhythmics…"
      bind:value={k.relevantMedications}
    />
  </Field>

  <Field label="Questions asked">
    <CheckboxGroup label="Questions asked">
      <label>
        <CheckboxInput
          label="All symptom and cardiac-history questions asked: anything not ticked does not apply"
          bind:checked={k.screenComplete}
        />
        All symptom and cardiac-history questions asked: anything not ticked does not apply
      </label>
    </CheckboxGroup>
  </Field>
</Fieldset>
