<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { RadioGroup, TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';

  const d = assessment.data.rolePlay2;

  const safetyOptions = [
    { value: 'low', label: 'Low — routine, non-urgent' },
    { value: 'standard', label: 'Standard — typical clinical encounter' },
    { value: 'high', label: 'High — urgent, high-stakes, or breaking bad news' }
  ];
</script>

<Fieldset legend="Role-play 2 — Clinical explanation">
  <p class="hint">
    A clinical-explanation scenario: explaining a diagnosis, treatment, or procedure to the patient
    or a relative.
  </p>
  <Field label="Scenario title" required inputId="rolePlay2-scenarioTitle">
    <TextInput
      id="rolePlay2-scenarioTitle"
      label="Scenario title"
      required
      bind:value={d.scenarioTitle}
    />
  </Field>
  <Field label="Scenario summary" inputId="rolePlay2-scenarioSummary">
    <TextAreaInput
      autoResize
      id="rolePlay2-scenarioSummary"
      label="Scenario summary"
      rows={3}
      bind:value={d.scenarioSummary}
    />
  </Field>
  <Field label="Patient (interlocutor) role" inputId="rolePlay2-patientRole">
    <TextInput
      id="rolePlay2-patientRole"
      label="Patient (interlocutor) role"
      bind:value={d.patientRole}
    />
  </Field>
  <Field label="Clinical setting" inputId="rolePlay2-setting">
    <TextInput id="rolePlay2-setting" label="Clinical setting" bind:value={d.setting} />
  </Field>
  <Field label="Safety-criticality of the scenario">
    <RadioGroup label="Safety-criticality of the scenario">
      {#each safetyOptions as opt (opt.value)}
        <label>
          <input
            type="radio"
            class="radio-input"
            name="rolePlay2-safetyCriticality"
            value={opt.value}
            bind:group={d.safetyCriticality}
          />
          {opt.label}
        </label>
      {/each}
    </RadioGroup>
  </Field>
  <Field label="Examiner notes for this role-play" inputId="rolePlay2-examinerNotes">
    <TextAreaInput
      autoResize
      id="rolePlay2-examinerNotes"
      label="Examiner notes for this role-play"
      rows={4}
      bind:value={d.examinerNotes}
    />
  </Field>
</Fieldset>
