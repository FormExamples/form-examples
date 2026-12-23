<script lang="ts">
  import { store } from '#lib/stores/assessment.svelte.js';
  import TextField from '#lib/components/ui/TextField.svelte';
  import SelectField from '#lib/components/ui/SelectField.svelte';
</script>

<section>
  <h2 class="text-xl font-semibold mb-4">Step 2 — Passenger identification</h2>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <TextField id="passengerName" label="Full name" bind:value={store.data.passengerName} />
    <TextField
      id="passengerDateOfBirth"
      label="Date of birth"
      type="date"
      bind:value={store.data.passengerDateOfBirth}
    />
    <SelectField
      label="Sex"
      bind:value={store.data.passengerSex}
      options={[
        { value: 'male', label: 'Male' },
        { value: 'female', label: 'Female' },
        { value: 'other', label: 'Other' }
      ]}
    />
    <TextField label="Nationality" bind:value={store.data.passengerNationality} />
    <TextField label="Passport number" bind:value={store.data.passengerPassportNumber} />
    <TextField
      label="National health ID (NHS / equivalent)"
      bind:value={store.data.passengerNationalHealthId}
    />
    <TextField label="Address" bind:value={store.data.passengerAddress} />
    <TextField
      label="Emergency contact (name and phone)"
      bind:value={store.data.emergencyContact}
    />
  </div>
</section>
