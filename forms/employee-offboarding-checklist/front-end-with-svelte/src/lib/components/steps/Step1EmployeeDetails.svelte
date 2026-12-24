<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { DateInput, TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const d = assessment.data.employeeDetails;
</script>

<Fieldset legend="Employee Details">
  <p class="hint">Identify the departing employee and the reason for leaving.</p>

  <div class="grid gap-4 sm:grid-cols-2">
    <Field label="Given name" required inputId="givenName">
      <TextInput id="givenName" label="Given name" required bind:value={d.givenName} />
    </Field>
    <Field label="Family name" required inputId="familyName">
      <TextInput id="familyName" label="Family name" required bind:value={d.familyName} />
    </Field>
    <Field label="Employee ID" inputId="employeeId">
      <TextInput id="employeeId" label="Employee ID" bind:value={d.employeeId} />
    </Field>
    <Field label="Work email" inputId="email">
      <TextInput id="email" label="Work email" bind:value={d.email} />
    </Field>
    <Field label="Job title" inputId="jobTitle">
      <TextInput id="jobTitle" label="Job title" bind:value={d.jobTitle} />
    </Field>
    <Field label="Department" inputId="department">
      <TextInput id="department" label="Department" bind:value={d.department} />
    </Field>
    <Field label="Line manager" inputId="lineManager">
      <TextInput id="lineManager" label="Line manager" bind:value={d.lineManager} />
    </Field>
    <Field label="Start date" inputId="startDate">
      <DateInput id="startDate" label="Start date" bind:value={d.startDate} />
    </Field>
    <Field label="Last working day" required inputId="lastWorkingDay">
      <DateInput
        id="lastWorkingDay"
        label="Last working day"
        required
        bind:value={d.lastWorkingDay}
      />
    </Field>
    <Field label="Reason for leaving" required inputId="reasonForLeaving">
      <Select id="reasonForLeaving" label="Reason for leaving" bind:value={d.reasonForLeaving}>
        <option value="">Select…</option>
        <option value="resignation">Resignation</option>
        <option value="retirement">Retirement</option>
        <option value="redundancy">Redundancy</option>
        <option value="dismissal">Dismissal</option>
        <option value="end-of-fixed-term">End of fixed term</option>
        <option value="transfer">Transfer</option>
        <option value="other">Other</option>
      </Select>
    </Field>
  </div>

  {#if d.reasonForLeaving === 'other'}
    <Field label="Reason for leaving (other)" inputId="reasonForLeavingOther">
      <TextInput
        id="reasonForLeavingOther"
        label="Reason for leaving (other)"
        bind:value={d.reasonForLeavingOther}
      />
    </Field>
  {/if}

  <Field label="Notes" inputId="employeeDetailsNotes">
    <TextAreaInput
      autoResize
      id="employeeDetailsNotes"
      label="Notes"
      rows={3}
      bind:value={d.employeeDetailsNotes}
    />
  </Field>
</Fieldset>
