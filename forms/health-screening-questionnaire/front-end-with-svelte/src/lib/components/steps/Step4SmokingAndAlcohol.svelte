<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import {
    AUDIT_C_BINGE_FREQUENCY,
    AUDIT_C_FREQUENCY,
    AUDIT_C_TYPICAL_QUANTITY,
    OPTIONS
  } from '#lib/config/options.js';
  import { questionnaireStore } from '#lib/stores/questionnaire.svelte.js';

  const d = questionnaireStore.data;

  // A <select> holds a string and the model a number. These read and write the
  // store itself: a local copy would show a restored draft as blank, then overwrite it.
  const selected = {
    get auditCFrequency() {
      return d.smokingAlcohol.auditCFrequency === null
        ? ''
        : String(d.smokingAlcohol.auditCFrequency);
    },
    set auditCFrequency(value) {
      d.smokingAlcohol.auditCFrequency = value === '' ? null : Number(value);
    },
    get auditCTypicalQuantity() {
      return d.smokingAlcohol.auditCTypicalQuantity === null
        ? ''
        : String(d.smokingAlcohol.auditCTypicalQuantity);
    },
    set auditCTypicalQuantity(value) {
      d.smokingAlcohol.auditCTypicalQuantity = value === '' ? null : Number(value);
    },
    get auditCBingeFrequency() {
      return d.smokingAlcohol.auditCBingeFrequency === null
        ? ''
        : String(d.smokingAlcohol.auditCBingeFrequency);
    },
    set auditCBingeFrequency(value) {
      d.smokingAlcohol.auditCBingeFrequency = value === '' ? null : Number(value);
    }
  };
</script>

<Fieldset legend="4. Lifestyle — Smoking and Alcohol">
  <p class="hint">
    AUDIT-C is the same three-item alcohol screen used elsewhere in this monorepo, scored 0 to 12.
  </p>

  <Field label="Smoking status" inputId="smokingAlcohol-smokingStatus">
    <Select
      id="smokingAlcohol-smokingStatus"
      label="Smoking status"
      bind:value={d.smokingAlcohol.smokingStatus}
    >
      <option value="">— Select —</option>
      {#each OPTIONS.smokingStatus as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Cigarettes per day" inputId="smokingAlcohol-cigarettesPerDay">
    <NumberInput
      id="smokingAlcohol-cigarettesPerDay"
      label="Cigarettes per day"
      min={0}
      max={200}
      bind:value={d.smokingAlcohol.cigarettesPerDay}
    />
  </Field>
  <Field
    label="AUDIT-C: how often do you have a drink containing alcohol?"
    inputId="smokingAlcohol-auditCFrequency"
  >
    <Select
      id="smokingAlcohol-auditCFrequency"
      label="AUDIT-C: how often do you have a drink containing alcohol?"
      bind:value={selected.auditCFrequency}
    >
      <option value="">— Select —</option>
      {#each AUDIT_C_FREQUENCY as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field
    label="AUDIT-C: how many standard drinks on a typical drinking day?"
    inputId="smokingAlcohol-auditCTypicalQuantity"
  >
    <Select
      id="smokingAlcohol-auditCTypicalQuantity"
      label="AUDIT-C: how many standard drinks on a typical drinking day?"
      bind:value={selected.auditCTypicalQuantity}
    >
      <option value="">— Select —</option>
      {#each AUDIT_C_TYPICAL_QUANTITY as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field
    label="AUDIT-C: how often do you have six or more drinks on one occasion?"
    inputId="smokingAlcohol-auditCBingeFrequency"
  >
    <Select
      id="smokingAlcohol-auditCBingeFrequency"
      label="AUDIT-C: how often do you have six or more drinks on one occasion?"
      bind:value={selected.auditCBingeFrequency}
    >
      <option value="">— Select —</option>
      {#each AUDIT_C_BINGE_FREQUENCY as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
</Fieldset>
