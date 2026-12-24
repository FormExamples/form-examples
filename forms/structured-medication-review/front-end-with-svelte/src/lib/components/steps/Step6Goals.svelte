<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput } from '@lilydesignsystem/svelte-headless';

  const g = assessment.data.goals;
</script>

<Fieldset legend="Step 6 of 8 — Patient goals and shared decisions">
  <p class="hint">Decisions agreed together with the patient.</p>

  <Field
    label="Shared decisions agreed with the patient"
    required
    description="Required for a complete review."
    inputId="goals-sharedDecisions"
  >
    <TextAreaInput
      autoResize
      id="goals-sharedDecisions"
      aria-describedby="goals-sharedDecisions-desc"
      label="Shared decisions agreed with the patient"
      rows={4}
      placeholder="e.g. Agreed to trial stopping amitriptyline and review pain in 4 weeks"
      bind:value={g.sharedDecisions}
    />
  </Field>
</Fieldset>
