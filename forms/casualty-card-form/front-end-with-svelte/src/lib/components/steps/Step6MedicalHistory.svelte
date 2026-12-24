<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import TextAreaInput from '#lib/components/ui/TextAreaInput.svelte';
  import TextInput from '#lib/components/ui/TextInput.svelte';
  import RadioGroup from '#lib/components/ui/RadioGroup.svelte';
  import type { Medication, Allergy, AllergySeverity } from '#lib/engine/types.js';

  const mh = assessment.data.medicalHistory;

  const severityOptions: { value: AllergySeverity; label: string }[] = [
    { value: 'mild', label: 'Mild' },
    { value: 'moderate', label: 'Moderate' },
    { value: 'anaphylaxis', label: 'Anaphylaxis' }
  ];

  function addMedication() {
    mh.medications = [...mh.medications, { name: '', dose: '', frequency: '' }];
  }

  function removeMedication(index: number) {
    mh.medications = mh.medications.filter((_: Medication, i: number) => i !== index);
  }

  function addAllergy() {
    mh.allergies = [...mh.allergies, { allergen: '', reaction: '', severity: '' }];
  }

  function removeAllergy(index: number) {
    mh.allergies = mh.allergies.filter((_: Allergy, i: number) => i !== index);
  }
</script>

<Fieldset
  title="Medical History"
  description="Past medical history, medications, allergies, and social history"
>
  <TextAreaInput
    label="Past Medical History"
    name="pastMedicalHistory"
    bind:value={mh.pastMedicalHistory}
    rows={3}
  />
  <TextAreaInput
    label="Past Surgical History"
    name="pastSurgicalHistory"
    bind:value={mh.pastSurgicalHistory}
    rows={2}
  />

  <hr class="my-6 border-base-300" />

  <h3 class="mb-3 text-lg font-semibold text-base-content">Medications</h3>
  <div class="space-y-3">
    {#each mh.medications as med, i (i)}
      <div class="flex items-start gap-2 rounded-lg border border-base-300 bg-base-200 p-3">
        <div class="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Medication name"
            bind:value={med.name}
            class="rounded border border-base-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
          />
          <input
            type="text"
            placeholder="Dose"
            bind:value={med.dose}
            class="rounded border border-base-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
          />
          <input
            type="text"
            placeholder="Frequency"
            bind:value={med.frequency}
            class="rounded border border-base-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
          />
        </div>
        <button
          type="button"
          onclick={() => removeMedication(i)}
          class="mt-1 text-error hover:text-error"
          aria-label="Remove medication"
        >
          &times;
        </button>
      </div>
    {/each}
    <button
      type="button"
      onclick={addMedication}
      class="rounded-lg border-2 border-dashed border-base-300 px-4 py-2 text-sm text-base-content/70 transition-colors hover:border-primary hover:text-primary"
    >
      + Add Medication
    </button>
  </div>

  <hr class="my-6 border-base-300" />

  <h3 class="mb-3 text-lg font-semibold text-base-content">Allergies</h3>
  <div class="space-y-3">
    {#each mh.allergies as allergy, i (i)}
      <div class="flex items-start gap-2 rounded-lg border border-base-300 bg-base-200 p-3">
        <div class="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Allergen"
            bind:value={allergy.allergen}
            class="rounded border border-base-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
          />
          <input
            type="text"
            placeholder="Reaction"
            bind:value={allergy.reaction}
            class="rounded border border-base-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
          />
          <select
            aria-label="Severity"
            bind:value={allergy.severity}
            class="rounded border border-base-300 px-2 py-1.5 text-sm focus:border-primary focus:outline-none"
          >
            <option value="">Severity</option>
            {#each severityOptions as opt (opt.value)}
              <option value={opt.value}>{opt.label}</option>
            {/each}
          </select>
        </div>
        <button
          type="button"
          onclick={() => removeAllergy(i)}
          class="mt-1 text-error hover:text-error"
          aria-label="Remove allergy"
        >
          &times;
        </button>
      </div>
    {/each}
    <button
      type="button"
      onclick={addAllergy}
      class="rounded-lg border-2 border-dashed border-base-300 px-4 py-2 text-sm text-base-content/70 transition-colors hover:border-primary hover:text-primary"
    >
      + Add Allergy
    </button>
  </div>

  <hr class="my-6 border-base-300" />

  <h3 class="mb-3 text-lg font-semibold text-base-content">Other History</h3>
  <RadioGroup
    label="Tetanus Status"
    name="tetanusStatus"
    bind:value={mh.tetanusStatus}
    options={[
      { value: 'up-to-date', label: 'Up to date' },
      { value: 'not-up-to-date', label: 'Not up to date' },
      { value: 'unknown', label: 'Unknown' }
    ]}
  />
  <RadioGroup
    label="Smoking Status"
    name="smokingStatus"
    bind:value={mh.smokingStatus}
    options={[
      { value: 'current', label: 'Current smoker' },
      { value: 'ex', label: 'Ex-smoker' },
      { value: 'never', label: 'Never smoked' }
    ]}
  />
  <TextInput
    label="Alcohol Consumption"
    name="alcoholConsumption"
    bind:value={mh.alcoholConsumption}
    placeholder="e.g. 10 units/week"
  />
  <TextInput
    label="Recreational Drug Use"
    name="recreationalDrugUse"
    bind:value={mh.recreationalDrugUse}
  />
  <TextInput
    label="Last Oral Intake"
    name="lastOralIntake"
    bind:value={mh.lastOralIntake}
    placeholder="Time and type of last food/drink"
  />
</Fieldset>
