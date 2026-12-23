<script lang="ts">
  import { certificateStore } from '#lib/stores/certificate.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  const c = $derived(certificateStore.data);
</script>

<Fieldset legend="Vaccinee identity" description="The traveller named on the certificate.">
  <div class="field">
    <label class="label" for="familyName">Surname</label>
    <input id="familyName" class="text-input" bind:value={c.patientFamilyName} />
  </div>
  <div class="field">
    <label class="label" for="givenName">Given names</label>
    <input id="givenName" class="text-input" bind:value={c.patientGivenName} />
  </div>
  <div class="field">
    <label class="label" for="birthDate">Date of birth</label>
    <input id="birthDate" type="date" class="date-input" bind:value={c.patientBirthDate} />
  </div>
  <div class="field">
    <label class="label" for="sex">Sex</label>
    <select id="sex" class="select" bind:value={c.patientSex}>
      <option value="">Select…</option>
      <option>male</option><option>female</option>
      <option>other</option><option>unspecified</option>
    </select>
  </div>
  <div class="field">
    <label class="label" for="nationality">Nationality (ISO 3166-1 alpha-3)</label>
    <input
      id="nationality"
      class="text-input"
      maxlength="3"
      bind:value={c.patientNationalityAlpha3}
    />
  </div>
  <div class="field">
    <label class="label" for="travelDocKind">Travel document kind</label>
    <select id="travelDocKind" class="select" bind:value={c.patientTravelDocumentKind}>
      <option value="">Select…</option>
      <option value="passport">passport</option>
      <option value="national-id">national-id</option>
      <option value="travel-document">travel-document</option>
      <option value="other">other</option>
    </select>
  </div>
  <div class="field">
    <label class="label" for="travelDocNumber">Travel document number</label>
    <input id="travelDocNumber" class="text-input" bind:value={c.patientTravelDocumentNumber} />
  </div>
</Fieldset>
