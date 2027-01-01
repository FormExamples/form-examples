<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { certificateStore } from '#lib/stores/certificate.svelte.js';
  import { validateCertificate } from '#lib/engine/validation-rules.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleCertificates } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import Step01CentreAndClinician from '#lib/components/steps/Step01CentreAndClinician.svelte';
  import Step02VaccineeIdentity from '#lib/components/steps/Step02VaccineeIdentity.svelte';
  import Step03VaccineeSignature from '#lib/components/steps/Step03VaccineeSignature.svelte';
  import Step04TravelContext from '#lib/components/steps/Step04TravelContext.svelte';
  import Step05EntryDiseaseVaccine from '#lib/components/steps/Step05EntryDiseaseVaccine.svelte';
  import Step06EntryAdministration from '#lib/components/steps/Step06EntryAdministration.svelte';
  import Step07EntryValidityStamp from '#lib/components/steps/Step07EntryValidityStamp.svelte';
  import Step08Summary from '#lib/components/steps/Step08Summary.svelte';

  const plural = 'international-certificates-of-vaccination-or-prophylaxis';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample certificate (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleCertificates.find((s) => s.id === id)?.data;
    if (certificateStore.id !== id) {
      certificateStore.loadForId(id, seed);
      errors = [];
    }
  });

  function validate(): boolean {
    const d = certificateStore.data;
    const found: { id: string; message: string }[] = [];
    if (d.centreName.trim() === '') {
      found.push({ id: 'centreName', message: 'Centre name is required.' });
    }
    if (d.clinicianName.trim() === '') {
      found.push({ id: 'clinicianName', message: 'Supervising clinician name is required.' });
    }
    if (d.patientFamilyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Vaccinee surname is required.' });
    }
    if (d.patientBirthDate === '') {
      found.push({ id: 'birthDate', message: 'Date of birth is required.' });
    }
    if (d.entryDisease === '') {
      found.push({ id: 'disease', message: 'Disease is required.' });
    }
    if (d.entryVaccinationDate === '') {
      found.push({ id: 'vaccinationDate', message: 'Date of vaccination is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    certificateStore.result = validateCertificate(certificateStore.data);
    goto(`/international-certificate-of-vaccination-or-prophylaxis/${plural}/${id}/report`);
  }

  function startOver() {
    const seed = sampleCertificates.find((s) => s.id === id)?.data;
    certificateStore.reset();
    certificateStore.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New certificate' : `Certificate ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the eight sections; the certificate is validated against the rules in the form
    specification on submit.
  </p>
  <FormProgress
    label="Certificate sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={certificateStore.data}
  />

  {#if errors.length > 0}
    <ErrorSummary title="Please fix the following before submitting" class="mb-6">
      <ul>
        {#each errors as e (e.id)}
          <li><a href={`#${e.id}`}>{e.message}</a></li>
        {/each}
      </ul>
    </ErrorSummary>
  {/if}

  <Form
    novalidate
    label="International Certificate of Vaccination or Prophylaxis"
    onsubmit={submit}
  >
    <div class="contents" data-step="01">
      <Step01CentreAndClinician />
    </div>
    <div class="contents" data-step="02">
      <Step02VaccineeIdentity />
    </div>
    <div class="contents" data-step="03">
      <Step03VaccineeSignature />
    </div>
    <div class="contents" data-step="04">
      <Step04TravelContext />
    </div>
    <div class="contents" data-step="05">
      <Step05EntryDiseaseVaccine />
    </div>
    <div class="contents" data-step="06">
      <Step06EntryAdministration />
    </div>
    <div class="contents" data-step="07">
      <Step07EntryValidityStamp />
    </div>
    <div class="contents" data-step="08">
      <Step08Summary />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Validate &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
