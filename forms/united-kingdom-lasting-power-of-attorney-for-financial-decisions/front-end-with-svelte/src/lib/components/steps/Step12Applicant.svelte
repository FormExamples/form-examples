<script lang="ts">
  import { store } from '#lib/stores/lpa.svelte.js';
  import RadioGroup from '#lib/components/ui/RadioGroup.svelte';

  // Each applicant has a signature record in the LPA's `signatures` array (section
  // 15 is the registration signature), so the attorneys applying are the ones with
  // a record there. The donor's own record, made in step 15, is not one of them.
  type Signature = (typeof store.data.signatures)[number];
  const isApplicant = (s: Signature) => s.role === 'applicant' && s.lp1fSection === 15;
  const isDonor = (s: Signature) => s.signatoryPersonId === store.data.donor.id;

  const selectedAttorneyIds = $derived(
    store.data.signatures
      .filter((s) => isApplicant(s) && !isDonor(s))
      .map((s) => s.signatoryPersonId)
  );

  // When the kind of applicant changes, drop the records of the other kind. The
  // donor's record must stay while the donor applies: step 15 would only make it again.
  $effect(() => {
    const kind = store.data.registrationApplication.applicantKind;
    const fits = (s: Signature) =>
      !isApplicant(s) || (isDonor(s) ? kind === 'donor' : kind === 'attorneys');
    if (!store.data.signatures.every(fits)) {
      store.data.signatures = store.data.signatures.filter(fits);
    }
  });

  // The record exists from now on; it is signed and dated in step 15.
  function toggleAttorney(personId: string, checked: boolean) {
    if (!checked) {
      store.data.signatures = store.data.signatures.filter(
        (s) => !(isApplicant(s) && s.signatoryPersonId === personId)
      );
    } else if (!selectedAttorneyIds.includes(personId)) {
      store.data.signatures.push({
        id: `sig-applicant-${personId}`,
        signatoryPersonId: personId,
        role: 'applicant',
        lp1fSection: 15,
        signatureBlobPath: '',
        signedOn: '',
        signedOnBehalfFullName: '',
        isWitnessed: false,
        witness: null
      });
    }
  }

  const applicantOptions = [
    { value: 'donor', label: 'The donor is applying to register the LPA' },
    { value: 'attorneys', label: 'One or more attorneys are applying to register the LPA' }
  ];
</script>

<section>
  <h2 class="text-xl font-semibold mb-2">Step 12 &mdash; Applicant (LP1F section 12)</h2>
  <p class="text-sm text-base-content/70 mb-3">
    Only the donor or one or more attorneys may apply to register the LPA. When attorneys are
    appointed jointly, every joint attorney must apply (and sign section 15).
  </p>

  <RadioGroup
    name="applicantKind"
    options={applicantOptions}
    bind:value={store.data.registrationApplication.applicantKind}
  />

  {#if store.data.registrationApplication.applicantKind === 'attorneys'}
    <div class="mt-4 space-y-3">
      <h3 class="text-sm font-semibold text-base-content/80">Which attorneys are applying?</h3>
      {#if store.data.attorneys.length === 0}
        <p class="text-sm text-error">
          No attorneys have been added yet. Go back to step 2 to add at least one.
        </p>
      {/if}
      {#each store.data.attorneys as a (a.person.id)}
        <div class="border border-base-300 rounded p-3 bg-base-200 space-y-2">
          <label class="inline-flex items-start gap-2">
            <input
              type="checkbox"
              class="mt-1"
              checked={selectedAttorneyIds.includes(a.person.id)}
              onchange={(e) =>
                toggleAttorney(a.person.id, (e.currentTarget as HTMLInputElement).checked)}
            />
            <span class="text-sm text-base-content/80">
              Attorney #{a.ordinal} &mdash; {a.person.givenName}
              {a.person.familyName}
            </span>
          </label>
          {#if selectedAttorneyIds.includes(a.person.id)}
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3 ml-6 text-sm text-base-content/80">
              <p>
                <span class="font-medium">Full name:</span>
                {`${a.person.givenName} ${a.person.familyName}`.trim() || '(not set)'}
              </p>
              <p>
                <span class="font-medium">Date of birth:</span>
                {a.person.dateOfBirth || '(not set)'}
              </p>
            </div>
          {/if}
        </div>
      {/each}
    </div>
  {/if}
</section>
