<script lang="ts">
  import { store } from '#lib/state.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '#lib/components/ui/Select.svelte';
</script>

<Fieldset legend="Step 2 — Patient identification">
  <div class="field-grid">
    <Field label="NHS number">
      <TextInput label="NHS number" bind:value={store.data.patient.nhsNumber} />
    </Field>
    <Field label="MRN"><TextInput label="MRN" bind:value={store.data.patient.mrn} /></Field>
    <Field label="First name" inputId="step-2-first-name" error={store.errors['step-2-first-name']}>
      <TextInput
        id="step-2-first-name"
        label="First name"
        bind:value={store.data.patient.firstName}
        aria-invalid={store.errors['step-2-first-name'] ? 'true' : undefined}
      />
    </Field>
    <Field label="Last name" inputId="step-2-last-name" error={store.errors['step-2-last-name']}>
      <TextInput
        id="step-2-last-name"
        label="Last name"
        bind:value={store.data.patient.lastName}
        aria-invalid={store.errors['step-2-last-name'] ? 'true' : undefined}
      />
    </Field>
    <Field label="Date of birth">
      <input
        class="text-input"
        type="date"
        aria-label="Date of birth"
        bind:value={store.data.patient.dateOfBirth}
      />
    </Field>
    <Field label="Sex">
      <Select label="Sex" bind:value={store.data.patient.sex}>
        <option value="">—</option><option value="male">Male</option><option value="female">
          Female
        </option><option value="intersex">Intersex</option><option value="unknown">Unknown</option>
      </Select>
    </Field>
    <Field label="Weight (kg)">
      <NumberInput
        label="Weight (kg)"
        min={0}
        max={400}
        step={0.1}
        bind:value={store.data.patient.weightKg}
      />
    </Field>
    <Field label="Height (cm)">
      <NumberInput
        label="Height (cm)"
        min={0}
        max={250}
        step={0.1}
        bind:value={store.data.patient.heightCm}
      />
    </Field>
    <Field label="Allergies summary" class="field-span-2">
      <TextAreaInput
        label="Allergies summary"
        rows={2}
        bind:value={store.data.patient.allergiesSummary}
      />
    </Field>
    <Field label="Consent status">
      <Select label="Consent status" bind:value={store.data.patient.consentStatus}>
        <option value="">—</option><option value="signed-form-1">
          Signed Consent Form 1 (adult, capacity)
        </option><option value="signed-form-2">Signed Consent Form 2 (parental)</option><option
          value="signed-form-3"
        >
          Signed Consent Form 3 (no GA)
        </option><option value="signed-form-4">Signed Consent Form 4 (best interest)</option><option
          value="verbal-emergency"
        >
          Verbal in emergency
        </option><option value="not-required">Not required</option>
      </Select>
    </Field>
    <Field label="Operative side marked?">
      <Select label="Operative side marked?" bind:value={store.data.patient.sideMarked}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">
          No
        </option><option value="na">N/A</option>
      </Select>
    </Field>
    <Field label="WHO Sign-In completed?">
      <Select label="WHO Sign-In completed?" bind:value={store.data.patient.whoSignInCompleted}>
        <option value="">—</option><option value="yes">Yes</option><option value="no">No</option>
      </Select>
    </Field>
  </div>
</Fieldset>
