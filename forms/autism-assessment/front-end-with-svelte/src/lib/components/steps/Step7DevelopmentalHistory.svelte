<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const dh = assessment.data.developmentalHistory;
</script>

<Fieldset legend="Developmental History">
  <p class="hint">Early developmental milestones and behaviors.</p>

  <Field label="Language milestones" inputId="languageMilestones">
    <TextAreaInput
      autoResize
      id="languageMilestones"
      label="Language milestones"
      rows={3}
      bind:value={dh.languageMilestones}
    />
  </Field>

  <Field label="Motor milestones" inputId="motorMilestones">
    <TextAreaInput
      autoResize
      id="motorMilestones"
      label="Motor milestones"
      rows={3}
      bind:value={dh.motorMilestones}
    />
  </Field>

  <Field label="Early social behavior" inputId="earlySocialBehavior">
    <TextAreaInput
      autoResize
      id="earlySocialBehavior"
      label="Early social behavior"
      rows={3}
      bind:value={dh.earlySocialBehavior}
    />
  </Field>

  <Field label="Any developmental concerns" inputId="developmentalConcerns">
    <TextAreaInput
      autoResize
      id="developmentalConcerns"
      label="Developmental concerns"
      rows={3}
      bind:value={dh.developmentalConcerns}
    />
  </Field>
</Fieldset>
