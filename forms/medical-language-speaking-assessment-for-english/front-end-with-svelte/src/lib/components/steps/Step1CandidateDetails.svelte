<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';

  const d = assessment.data.candidate;
</script>

<Fieldset legend="Candidate details">
  <p class="hint">Identifying details for the candidate, the examiner, and the test sitting.</p>
  <div class="field-grid">
    <Field label="Candidate ID" required inputId="candidate-candidateId">
      <TextInput
        id="candidate-candidateId"
        label="Candidate ID"
        required
        bind:value={d.candidateId}
      />
    </Field>
    <Field label="Candidate name" required inputId="candidate-candidateName">
      <TextInput
        id="candidate-candidateName"
        label="Candidate name"
        required
        bind:value={d.candidateName}
      />
    </Field>
    <Field label="Examiner name" required inputId="candidate-examinerName">
      <TextInput
        id="candidate-examinerName"
        label="Examiner name"
        required
        bind:value={d.examinerName}
      />
    </Field>
    <Field label="Test centre" inputId="candidate-testCentre">
      <TextInput id="candidate-testCentre" label="Test centre" bind:value={d.testCentre} />
    </Field>
    <Field label="Test date" required inputId="candidate-testDate">
      <DateInput id="candidate-testDate" label="Test date" required bind:value={d.testDate} />
    </Field>
    <Field label="Candidate first language" inputId="candidate-firstLanguage">
      <TextInput
        id="candidate-firstLanguage"
        label="Candidate first language"
        bind:value={d.firstLanguage}
      />
    </Field>
    <Field label="Country where the candidate trained" inputId="candidate-countryOfTraining">
      <TextInput
        id="candidate-countryOfTraining"
        label="Country where the candidate trained"
        bind:value={d.countryOfTraining}
      />
    </Field>
    <Field label="Years of clinical experience" inputId="candidate-yearsOfExperience">
      <select id="candidate-yearsOfExperience" class="select" bind:value={d.yearsOfExperience}>
        <option value="">Select…</option>
        <option value="0-2">0 to 2 years</option>
        <option value="3-5">3 to 5 years</option>
        <option value="6-10">6 to 10 years</option>
        <option value="11+">11 or more years</option>
      </select>
    </Field>
  </div>
</Fieldset>

<style>
  .field-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }
  @media (max-width: 640px) {
    .field-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
