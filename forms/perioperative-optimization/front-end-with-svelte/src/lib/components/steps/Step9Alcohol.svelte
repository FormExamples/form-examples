<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { OPTIONS, YES_NO_OPTS } from '#lib/config/options.js';
  import { assessmentStore } from '#lib/stores/assessment.svelte.js';

  const d = assessmentStore.data;

  // A <select> holds a string and the model a number. These read and write the
  // store itself: a local copy would show a restored draft as blank, then overwrite it.
  const selected = {
    get auditCFrequency() {
      return d.alcohol.auditCFrequency === null ? '' : String(d.alcohol.auditCFrequency);
    },
    set auditCFrequency(value) {
      d.alcohol.auditCFrequency = value === '' ? null : Number(value);
    },
    get auditCTypicalQuantity() {
      return d.alcohol.auditCTypicalQuantity === null
        ? ''
        : String(d.alcohol.auditCTypicalQuantity);
    },
    set auditCTypicalQuantity(value) {
      d.alcohol.auditCTypicalQuantity = value === '' ? null : Number(value);
    },
    get auditCBingeFrequency() {
      return d.alcohol.auditCBingeFrequency === null ? '' : String(d.alcohol.auditCBingeFrequency);
    },
    set auditCBingeFrequency(value) {
      d.alcohol.auditCBingeFrequency = value === '' ? null : Number(value);
    }
  };
</script>

<Fieldset legend="9. Alcohol and Other Substances">
  <p class="hint">Domain 4. AUDIT-C is the three-item consumption subset, scored 0 to 12.</p>

  <Field
    label="Alcohol (units/week)"
    inputId="alcohol-alcoholUnitsPerWeek"
    description="Above 14 triggers the domain."
  >
    <NumberInput
      id="alcohol-alcoholUnitsPerWeek"
      aria-describedby="alcohol-alcoholUnitsPerWeek-desc"
      label="Alcohol (units/week)"
      min={0}
      max={300}
      step="0.1"
      bind:value={d.alcohol.alcoholUnitsPerWeek}
    />
  </Field>
  <Field
    label="AUDIT-C: how often do you have a drink containing alcohol?"
    inputId="alcohol-auditCFrequency"
  >
    <Select
      id="alcohol-auditCFrequency"
      label="AUDIT-C: how often do you have a drink containing alcohol?"
      bind:value={selected.auditCFrequency}
    >
      <option value="">— Select —</option>
      {#each OPTIONS.auditCFrequency as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field
    label="AUDIT-C: how many standard drinks on a typical drinking day?"
    inputId="alcohol-auditCTypicalQuantity"
  >
    <Select
      id="alcohol-auditCTypicalQuantity"
      label="AUDIT-C: how many standard drinks on a typical drinking day?"
      bind:value={selected.auditCTypicalQuantity}
    >
      <option value="">— Select —</option>
      {#each OPTIONS.auditCQuantity as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field
    label="AUDIT-C: how often do you have six or more drinks on one occasion?"
    inputId="alcohol-auditCBingeFrequency"
  >
    <Select
      id="alcohol-auditCBingeFrequency"
      label="AUDIT-C: how often do you have six or more drinks on one occasion?"
      bind:value={selected.auditCBingeFrequency}
    >
      <option value="">— Select —</option>
      {#each OPTIONS.auditCBinge as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Dependence features" inputId="alcohol-alcoholDependenceFeatures">
    <Select
      id="alcohol-alcoholDependenceFeatures"
      label="Dependence features"
      bind:value={d.alcohol.alcoholDependenceFeatures}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Reduction plan agreed" inputId="alcohol-alcoholReductionPlanAgreed">
    <Select
      id="alcohol-alcoholReductionPlanAgreed"
      label="Reduction plan agreed"
      bind:value={d.alcohol.alcoholReductionPlanAgreed}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Alcohol services referral" inputId="alcohol-alcoholServicesReferral">
    <Select
      id="alcohol-alcoholServicesReferral"
      label="Alcohol services referral"
      bind:value={d.alcohol.alcoholServicesReferral}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Recreational drug use" inputId="alcohol-recreationalDrugUse">
    <Select
      id="alcohol-recreationalDrugUse"
      label="Recreational drug use"
      bind:value={d.alcohol.recreationalDrugUse}
    >
      <option value="">— Select —</option>
      {#each YES_NO_OPTS as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Which drugs" inputId="alcohol-recreationalDrugDetail">
    <TextInput
      id="alcohol-recreationalDrugDetail"
      label="Which drugs"
      bind:value={d.alcohol.recreationalDrugDetail}
    />
  </Field>
  <Field label="Alcohol notes" inputId="alcohol-alcoholNotes">
    <TextAreaInput
      autoResize
      id="alcohol-alcoholNotes"
      label="Alcohol notes"
      rows={2}
      bind:value={d.alcohol.alcoholNotes}
    />
  </Field>
</Fieldset>
