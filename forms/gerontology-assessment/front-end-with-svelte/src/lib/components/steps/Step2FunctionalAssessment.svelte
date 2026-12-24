<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Select from '@lilydesignsystem/svelte-headless/Select';

  const f = assessment.data.functionalAssessment;

  const adlOptions = [
    { value: 'independent', label: 'Independent' },
    { value: 'needs-assistance', label: 'Needs Assistance' },
    { value: 'dependent', label: 'Dependent' }
  ];

  const cfsOptions = [
    {
      value: '1',
      label: '1 - Very fit: robust, active, exercises regularly; among the fittest for their age'
    },
    { value: '2', label: '2 - Fit: no active disease symptoms, less fit than level 1' },
    {
      value: '3',
      label:
        '3 - Managing well: medical problems well controlled, not regularly active beyond walking'
    },
    {
      value: '4',
      label:
        '4 - Very mild frailty: not dependent on others for daily help, but symptoms limit activities'
    },
    {
      value: '5',
      label:
        '5 - Mild frailty: needs help with high-order tasks (money, transport, heavy housework, medicines)'
    },
    {
      value: '6',
      label:
        '6 - Moderate frailty: needs help with all outside activities, keeping house, and often bathing'
    },
    { value: '7', label: '7 - Severe frailty: completely dependent for personal care, but stable' },
    {
      value: '8',
      label:
        '8 - Very severe frailty: completely dependent for personal care and approaching end of life'
    },
    {
      value: '9',
      label:
        '9 - Terminally ill: life expectancy under 6 months, not otherwise living with severe frailty'
    }
  ];

  const bADLs: { key: keyof typeof f; label: string; id: string }[] = [
    { key: 'bathingADL', label: 'Bathing', id: 'bathingADL' },
    { key: 'dressingADL', label: 'Dressing', id: 'dressingADL' },
    { key: 'toiletingADL', label: 'Toileting', id: 'toiletingADL' },
    { key: 'transferringADL', label: 'Transferring', id: 'transferringADL' },
    { key: 'feedingADL', label: 'Feeding', id: 'feedingADL' }
  ];

  const iADLs: { key: keyof typeof f; label: string; id: string }[] = [
    { key: 'cookingIADL', label: 'Cooking', id: 'cookingIADL' },
    { key: 'cleaningIADL', label: 'Cleaning', id: 'cleaningIADL' },
    { key: 'shoppingIADL', label: 'Shopping', id: 'shoppingIADL' },
    { key: 'financesIADL', label: 'Managing Finances', id: 'financesIADL' },
    {
      key: 'medicationManagementIADL',
      label: 'Medication Management',
      id: 'medicationManagementIADL'
    }
  ];
</script>

<Fieldset legend="Functional Assessment">
  <p class="hint">
    Activities of Daily Living (ADLs) and Instrumental Activities of Daily Living (IADLs).
  </p>

  <h3 class="subhead">Basic ADLs</h3>
  {#each bADLs as item (item.key)}
    <Field label={item.label} required inputId={item.id}>
      <Select id={item.id} label={item.label} required bind:value={f[item.key]}>
        <option value="">-- Select --</option>
        {#each adlOptions as opt (opt.value)}<option value={opt.value}>{opt.label}</option>{/each}
      </Select>
    </Field>
  {/each}

  <h3 class="subhead">Instrumental ADLs</h3>
  {#each iADLs as item (item.key)}
    <Field label={item.label} required inputId={item.id}>
      <Select id={item.id} label={item.label} required bind:value={f[item.key]}>
        <option value="">-- Select --</option>
        {#each adlOptions as opt (opt.value)}<option value={opt.value}>{opt.label}</option>{/each}
      </Select>
    </Field>
  {/each}

  <h3 class="subhead">Clinical Frailty Scale</h3>
  <Field
    label="Clinical Frailty Scale score (judged by the clinician)"
    description="Judge how the patient was about 2 weeks ago, not how they are when acutely ill. The form does not work this out."
    inputId="clinicalFrailtyScale"
  >
    <Select
      id="clinicalFrailtyScale"
      aria-describedby="clinicalFrailtyScale-desc"
      label="Clinical Frailty Scale score"
      bind:value={f.clinicalFrailtyScale}
    >
      <option value="">-- Select --</option>
      {#each cfsOptions as opt (opt.value)}<option value={opt.value}>{opt.label}</option>{/each}
    </Select>
  </Field>
</Fieldset>

<style>
  .subhead {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--color-text);
    margin: 1rem 0 0.5rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
</style>
