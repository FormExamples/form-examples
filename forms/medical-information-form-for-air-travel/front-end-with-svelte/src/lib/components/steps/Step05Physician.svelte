<script lang="ts">
  import { store } from '#lib/stores/assessment.svelte.js';
  import TextField from '#lib/components/ui/TextField.svelte';
</script>

<section>
  <h2 class="text-xl font-semibold mb-4">Step 5 — Attending physician</h2>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <TextField id="physicianName" label="Physician name" bind:value={store.data.physicianName} />
    <TextField label="Specialty" bind:value={store.data.physicianSpecialty} />

    <TextField
      label="Registration number (GMC, NMC or equivalent)"
      bind:value={store.data.physicianRegistrationNumber}
    />
    <TextField label="Clinic" bind:value={store.data.physicianClinic} />
    <TextField label="Email" type="email" bind:value={store.data.physicianEmail} />
    <TextField label="Phone" type="tel" bind:value={store.data.physicianPhone} />
    <TextField label="Address" bind:value={store.data.physicianAddress} />
  </div>
</section>
