<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { YES_NO } from '#lib/config/options.js';
  import { questionnaireStore } from '#lib/stores/questionnaire.svelte.js';

  const d = questionnaireStore.data;
</script>

<Fieldset legend="6. Family History">
  <p class="hint">
    Premature cardiac events and other hereditary conditions in the immediate family.
  </p>

  <Field
    label="Premature heart attack or stroke (before age 60) in a first-degree relative"
    inputId="familyHistory-familyHistoryPrematureCardiacEvent"
  >
    <Select
      id="familyHistory-familyHistoryPrematureCardiacEvent"
      label="Premature heart attack or stroke (before age 60) in a first-degree relative"
      bind:value={d.familyHistory.familyHistoryPrematureCardiacEvent}
    >
      <option value="">— Select —</option>
      {#each YES_NO as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Other hereditary conditions" inputId="familyHistory-familyHistoryOther">
    <TextAreaInput
      autoResize
      id="familyHistory-familyHistoryOther"
      label="Other hereditary conditions"
      rows={2}
      bind:value={d.familyHistory.familyHistoryOther}
    />
  </Field>
</Fieldset>
