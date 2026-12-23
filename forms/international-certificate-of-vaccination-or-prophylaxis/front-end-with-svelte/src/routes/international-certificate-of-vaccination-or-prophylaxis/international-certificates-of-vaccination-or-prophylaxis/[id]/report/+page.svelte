<script lang="ts">
  import { renderPdf } from '#lib/report/pdf-client.js';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { certificateStore } from '#lib/stores/certificate.svelte.js';
  import {
    diseaseLabel,
    validityStatusLabel,
    validityStatusColor,
    severityColor,
    validityPeriodLabel,
    calculateAge
  } from '#lib/engine/utils.js';
  import { Button } from '@lilydesignsystem/svelte-headless';

  const plural = 'international-certificates-of-vaccination-or-prophylaxis';

  const id = $derived(page.params.id ?? 'new');
  const data = $derived(certificateStore.data);
  const result = $derived(certificateStore.result);

  $effect(() => {
    if (!certificateStore.result) {
      goto(`/international-certificate-of-vaccination-or-prophylaxis/${plural}/${id}`);
    }
  });

  let pdfError = $state('');

  async function downloadPDF() {
    pdfError = '';
    try {
      const res = await renderPdf({ data: certificateStore.data, result: certificateStore.result });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `icvp-${data.patientFamilyName || id}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        pdfError = 'Failed to generate PDF. Please try again.';
      }
    } catch {
      pdfError = 'Failed to generate PDF. Please check your connection and try again.';
    }
  }
</script>

{#if result}
  <header class="border-b border-base-300 bg-base-100 shadow-sm no-print">
    <div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
      <h1 class="text-lg font-bold text-base-content">Certificate report</h1>
      <div class="flex items-center gap-3">
        {#if pdfError}
          <span class="text-sm text-error">{pdfError}</span>
        {/if}
        <Button data-variant="primary" onclick={downloadPDF}>Download PDF</Button>
        <Button data-variant="secondary" onclick={() => window.print()}>Print</Button>
        <Button
          data-variant="secondary"
          onclick={() =>
            goto(`/international-certificate-of-vaccination-or-prophylaxis/${plural}/${id}`)}
        >
          Edit
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-16 px-4 py-6">
    <!-- Overall validity banner -->
    <div
      class="mb-6 rounded-xl border-2 p-6 text-center {validityStatusColor(result.validityStatus)}"
    >
      <div class="text-3xl font-bold">
        {validityStatusLabel(result.validityStatus)}
      </div>
      <div class="mt-2 text-sm opacity-75">
        Validity period: {validityPeriodLabel(result.validFrom, result.validUntil)}
      </div>
    </div>

    <!-- Fired rules -->
    {#if result.firedRules.length > 0}
      <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-base-content">Fired rules</h2>
        <div class="space-y-2">
          {#each result.firedRules as rule (rule.code)}
            <div
              class="flex items-start gap-3 rounded-lg border p-3 {severityColor(rule.severity)}"
            >
              <span
                class="mt-0.5 rounded px-2 py-0.5 text-xs font-bold uppercase {severityColor(
                  rule.severity
                )}"
              >
                {rule.severity}
              </span>
              <div><span class="font-medium">{rule.code}:</span> {rule.message}</div>
            </div>
          {/each}
        </div>
      </div>
    {:else}
      <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
        <p class="text-success">All checks passed. The certificate is valid.</p>
      </div>
    {/if}

    <!-- Vaccinee summary -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-4 text-lg font-bold text-base-content">Vaccinee summary</h2>
      <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div>
          <span class="font-medium text-base-content/70">Name:</span>
          {data.patientGivenName}
          {data.patientFamilyName}
        </div>
        <div>
          <span class="font-medium text-base-content/70">DOB:</span>
          {data.patientBirthDate}
          {#if calculateAge(data.patientBirthDate)}(Age {calculateAge(data.patientBirthDate)}){/if}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Sex:</span>
          {data.patientSex || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Nationality:</span>
          {data.patientNationalityAlpha3 || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Centre:</span>
          {data.centreName} ({data.centreCountryAlpha3})
        </div>
        <div>
          <span class="font-medium text-base-content/70">Clinician:</span>
          {data.clinicianName}
        </div>
      </div>
    </div>

    <!-- Vaccination entry -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-4 text-lg font-bold text-base-content">Vaccination entry</h2>
      <div class="space-y-1 text-sm text-base-content/80">
        <div class="font-semibold text-base-content">
          {diseaseLabel(data.entryDisease)} — {data.entryVaccineName || '—'}
        </div>
        <div>
          Vaccinated {data.entryVaccinationDate || '—'} · {data.entryManufacturer || '—'} / batch {data.entryBatchNumber ||
            '—'}
        </div>
        <div>
          Clinician signature: {data.entryClinicianSignature ? 'recorded' : 'MISSING'}
        </div>
        {#if data.medicalWaiver === 'yes'}
          <div>Medical waiver: {data.medicalWaiverReason || 'no reason recorded'}</div>
        {/if}
      </div>
    </div>
  </main>
{/if}
