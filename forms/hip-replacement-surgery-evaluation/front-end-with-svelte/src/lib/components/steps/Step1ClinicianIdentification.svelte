<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { OPTIONS } from '#lib/config/options.js';
  import { evaluationStore } from '#lib/stores/evaluation.svelte.js';

  const d = evaluationStore.data;
</script>

<Fieldset legend="1. Clinician Identification">
  <p class="hint">Who is conducting the evaluation, where, and when.</p>

  <Field label="Clinician name" inputId="clinician-clinicianName" required>
    <TextInput
      id="clinician-clinicianName"
      label="Clinician name"
      bind:value={d.clinician.clinicianName}
      required
    />
  </Field>
  <Field label="Role" inputId="clinician-role" required>
    <Select id="clinician-role" label="Role" bind:value={d.clinician.role} required>
      <option value="">— Select —</option>
      {#each OPTIONS.role as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="GMC / registration number" inputId="clinician-gmcNumber">
    <TextInput
      id="clinician-gmcNumber"
      label="GMC / registration number"
      bind:value={d.clinician.gmcNumber}
    />
  </Field>
  <Field label="Site" inputId="clinician-siteName">
    <TextInput id="clinician-siteName" label="Site" bind:value={d.clinician.siteName} />
  </Field>
  <Field label="Assessment date" inputId="clinician-assessmentDate" required>
    <DateInput
      id="clinician-assessmentDate"
      label="Assessment date"
      bind:value={d.clinician.assessmentDate}
      required
    />
  </Field>
  <Field label="Assessment time" inputId="clinician-assessmentTime">
    <TextInput
      id="clinician-assessmentTime"
      type="time"
      label="Assessment time"
      bind:value={d.clinician.assessmentTime}
    />
  </Field>
</Fieldset>
