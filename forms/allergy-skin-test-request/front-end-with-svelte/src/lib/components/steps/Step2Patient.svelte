<script lang="ts">
  import { request } from '#lib/stores/request.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { CheckboxInput, DateInput, TextInput } from '@lilydesignsystem/svelte-headless';

  const p = $state(request.data.patient);
</script>

<Fieldset legend="Patient identification">
  <p class="hint">Patient demographics and access needs.</p>

  <div class="field-grid">
    <Field label="Given name" required inputId="givenName">
      <TextInput id="givenName" label="Given name" required bind:value={p.givenName} />
    </Field>
    <Field label="Family name" required inputId="familyName">
      <TextInput id="familyName" label="Family name" required bind:value={p.familyName} />
    </Field>
  </div>

  <div class="field-grid">
    <Field label="Date of birth" inputId="dateOfBirth">
      <DateInput id="dateOfBirth" label="Date of birth" bind:value={p.dateOfBirth} />
    </Field>
    <Field label="NHS number" inputId="nhsNumber">
      <TextInput
        id="nhsNumber"
        label="NHS number"
        placeholder="NNN NNN NNNN"
        bind:value={p.nhsNumber}
      />
    </Field>
  </div>

  <label class="bool-field">
    <CheckboxInput label="Interpreter required" bind:checked={p.interpreterRequired} />
    <span>Interpreter required</span>
  </label>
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
  .bool-field {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.5rem;
  }
</style>
