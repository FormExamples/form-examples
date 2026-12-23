<script lang="ts">
  import { application } from '#lib/stores/application.svelte.js';
  import Fieldset from '#lib/components/ui/Fieldset.svelte';
  import TextInput from '#lib/components/ui/TextInput.svelte';
  import TextAreaInput from '#lib/components/ui/TextAreaInput.svelte';
  import Select from '#lib/components/ui/Select.svelte';
  import RadioGroup from '#lib/components/ui/RadioGroup.svelte';

  const data = application.data;

  const selected = $derived(data.conditions);

  const yesNoOptions = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' }
  ];

  const diabetesTreatmentModeOptions = [
    { value: 'insulin', label: 'Insulin' },
    { value: 'oral-hypoglycaemic', label: 'Oral hypoglycaemic' },
    { value: 'insulin-and-oral', label: 'Insulin and oral' },
    { value: 'glp1-agonist', label: 'GLP-1 receptor agonist' },
    { value: 'diet-only', label: 'Diet only (excluded from FP92A)' }
  ];

  const cancerPhaseOptions = [
    { value: 'active-treatment', label: 'Active treatment' },
    { value: 'effects-of-cancer', label: 'Effects of cancer' },
    { value: 'effects-of-treatment', label: 'Effects of treatment' },
    { value: 'remission-with-ongoing-treatment', label: 'Remission with ongoing treatment' },
    { value: 'palliative', label: 'Palliative' }
  ];

  const histologyOptions = [
    { value: 'yes', label: 'Yes — histologically confirmed' },
    { value: 'no', label: 'No — clinical diagnosis only' },
    { value: 'pending', label: 'Pending histology' }
  ];
</script>

<Fieldset
  title="Qualifying condition detail"
  description="Provide the clinical detail required by NHSBSA for each selected qualifying condition."
>
  {#if selected.length === 0}
    <p class="text-sm text-base-content/60">
      Select at least one qualifying condition in Step 6 to enable this section.
    </p>
  {:else}
    <TextInput
      label="Earliest diagnosis date"
      name="diagnosisDate"
      type="date"
      bind:value={data.diagnosisDate}
    />

    <div class="grid grid-cols-1 gap-x-4 md:grid-cols-2">
      <TextInput label="SNOMED CT code" name="snomedCode" bind:value={data.snomedCode} />
      <TextInput label="ICD-10 code" name="icd10Code" bind:value={data.icd10Code} />
    </div>

    <TextAreaInput
      label="Treatment detail (drug and dose, for each condition)"
      name="treatmentDetail"
      bind:value={data.treatmentDetail}
      rows={3}
    />
  {/if}

  {#if selected.includes('hypoadrenalism')}
    <RadioGroup
      label="Hypoadrenalism: specific substitution therapy is essential"
      name="hypoadrenalismSubstitutionTherapy"
      options={yesNoOptions}
      bind:value={data.hypoadrenalismSubstitutionTherapy}
    />
  {/if}

  {#if selected.includes('diabetes-mellitus-not-diet-only')}
    <RadioGroup
      label="Diabetes treatment mode"
      name="diabetesTreatmentMode"
      options={diabetesTreatmentModeOptions}
      bind:value={data.diabetesTreatmentMode}
    />
  {/if}

  {#if selected.includes('myxoedema')}
    <RadioGroup
      label="Myxoedema: needs thyroid hormone replacement"
      name="myxoedemaThyroidReplacement"
      options={yesNoOptions}
      bind:value={data.myxoedemaThyroidReplacement}
    />
  {/if}

  {#if selected.includes('epilepsy-on-anticonvulsant')}
    <RadioGroup
      label="Epilepsy: needs continuous anticonvulsive therapy"
      name="continuousAnticonvulsantTherapy"
      options={yesNoOptions}
      bind:value={data.continuousAnticonvulsantTherapy}
    />
  {/if}

  {#if selected.includes('cancer-or-effects')}
    <TextInput
      label="Cancer site"
      name="cancerSite"
      bind:value={data.cancerSite}
      placeholder="e.g. breast, colorectal"
    />
    <Select
      label="Cancer treatment phase"
      name="cancerTreatmentPhase"
      options={cancerPhaseOptions}
      bind:value={data.cancerTreatmentPhase}
    />
    <RadioGroup
      label="Cancer: histology confirmed?"
      name="histologyConfirmed"
      options={histologyOptions}
      bind:value={data.histologyConfirmed}
    />
  {/if}
</Fieldset>
