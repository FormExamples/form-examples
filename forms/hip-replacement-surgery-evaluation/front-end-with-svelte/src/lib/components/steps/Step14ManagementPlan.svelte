<script lang="ts">
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import { DateInput, TextInput } from '@lilydesignsystem/svelte-headless';
  import Select from '@lilydesignsystem/svelte-headless/Select';
  import { OPTIONS } from '#lib/config/options.js';
  import { evaluationStore } from '#lib/stores/evaluation.svelte.js';

  const d = evaluationStore.data;
</script>

<Fieldset legend="14. Management Plan and Recommendation">
  <p class="hint">
    The clinician's plan, informed by (but not required to match) the computed candidacy
    recommendation shown on the summary step.
  </p>

  <Field label="Recommendation" inputId="plan-recommendation">
    <Select id="plan-recommendation" label="Recommendation" bind:value={d.plan.recommendation}>
      <option value="">— Select —</option>
      {#each OPTIONS.recommendation as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </Select>
  </Field>
  <Field label="Target list date" inputId="plan-targetListDate">
    <DateInput
      id="plan-targetListDate"
      label="Target list date"
      bind:value={d.plan.targetListDate}
    />
  </Field>
  <Field label="Responsible surgeon" inputId="plan-responsibleSurgeon">
    <TextInput
      id="plan-responsibleSurgeon"
      label="Responsible surgeon"
      bind:value={d.plan.responsibleSurgeon}
    />
  </Field>
</Fieldset>
