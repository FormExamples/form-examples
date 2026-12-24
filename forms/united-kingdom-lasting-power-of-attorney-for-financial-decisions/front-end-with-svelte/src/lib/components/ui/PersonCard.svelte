<script lang="ts">
  import type { Person } from '#lib/types.js';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import TextInput from './TextInput.svelte';
  import DateInput from './DateInput.svelte';
  import CheckboxField from './CheckboxField.svelte';
  import AddressInput from './AddressInput.svelte';

  let {
    person = $bindable(),
    showTrustCorporation = false,
    showBankruptcyFlags = false,
    showEmail = true,
    idPrefix = ''
  }: {
    person: Person;
    showTrustCorporation?: boolean;
    showBankruptcyFlags?: boolean;
    showEmail?: boolean;
    /** When set, the last-name and date-of-birth inputs get stable ids for error anchoring. */
    idPrefix?: string;
  } = $props();
</script>

<div class="border border-base-300 rounded p-3 bg-base-200 space-y-3">
  <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
    <Field label="Title">
      <TextInput label="Title" bind:value={person.title} placeholder="Mr / Mrs / Mx / Dr" />
    </Field>
    <Field label="First names">
      <TextInput label="First names" bind:value={person.givenName} />
    </Field>
    <Field label="Last name">
      <TextInput
        label="Last name"
        id={idPrefix ? `${idPrefix}-familyName` : undefined}
        bind:value={person.familyName}
      />
    </Field>
    <Field label="Other names known by">
      <TextInput label="Other names known by" bind:value={person.otherNames} />
    </Field>
    <Field label="Date of birth">
      <DateInput
        label="Date of birth"
        id={idPrefix ? `${idPrefix}-dateOfBirth` : undefined}
        bind:value={person.dateOfBirth}
      />
    </Field>
    {#if showEmail}
      <Field label="Email">
        <TextInput label="Email" type="email" bind:value={person.email} />
      </Field>
    {/if}
    <Field label="Phone">
      <TextInput label="Phone" type="tel" bind:value={person.phone} />
    </Field>
  </div>
  <AddressInput bind:address={person.address} />
  {#if showTrustCorporation}
    <CheckboxField
      label="This attorney is a trust corporation"
      bind:checked={person.isTrustCorporation}
    />
    {#if person.isTrustCorporation}
      <Field label="Trust corporation number">
        <TextInput label="Trust corporation number" bind:value={person.trustCorporationNumber} />
      </Field>
    {/if}
  {/if}
  {#if showBankruptcyFlags}
    <div class="space-y-1">
      <CheckboxField label="Currently bankrupt" bind:checked={person.isBankrupt} />
      <CheckboxField
        label="Subject to a debt relief order"
        bind:checked={person.hasDebtReliefOrder}
      />
    </div>
  {/if}
</div>
