<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const g = assessment.data.goalsPriorities;
</script>

<Fieldset legend="Goals and Priorities">
  <p class="hint">Identify your goals and priorities for occupational therapy intervention.</p>

  <Field label="Short-Term Goals" inputId="shortTermGoals">
    <TextAreaInput
      autoResize
      id="shortTermGoals"
      label="Short-Term Goals"
      rows={3}
      placeholder="What would you like to achieve in the next 2-4 weeks?"
      bind:value={g.shortTermGoals}
    />
  </Field>

  <Field label="Long-Term Goals" inputId="longTermGoals">
    <TextAreaInput
      autoResize
      id="longTermGoals"
      label="Long-Term Goals"
      rows={3}
      placeholder="What would you like to achieve in the next 3-6 months?"
      bind:value={g.longTermGoals}
    />
  </Field>

  <Field label="Priority Areas" inputId="priorityAreas">
    <TextAreaInput
      autoResize
      id="priorityAreas"
      label="Priority Areas"
      rows={3}
      placeholder="Which areas of daily life are most important for you to improve?"
      bind:value={g.priorityAreas}
    />
  </Field>

  <Field label="Discharge Goals" inputId="dischargeGoals">
    <TextAreaInput
      autoResize
      id="dischargeGoals"
      label="Discharge Goals"
      rows={3}
      placeholder="What would successful completion of OT look like for you?"
      bind:value={g.dischargeGoals}
    />
  </Field>
</Fieldset>
