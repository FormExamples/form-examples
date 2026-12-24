<script lang="ts">
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';
  import { formState } from '$stores/formState.svelte';

  const d = formState.data;
</script>

<Fieldset legend="4. Strategic alignment" data-step="4">
  <Field label="Parent summary" inputId="saParentSummary">
    <TextAreaInput
      autoResize
      id="saParentSummary"
      label="Parent summary"
      rows={3}
      bind:value={d.alignment.sa_parent_summary}
    />
  </Field>

  <Field label="Business value statement" inputId="saBusinessValueStatement">
    <TextAreaInput
      autoResize
      id="saBusinessValueStatement"
      label="Business value statement"
      rows={3}
      bind:value={d.alignment.sa_business_value_statement}
    />
  </Field>
</Fieldset>
