<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import NumberInput from '#lib/components/ui/NumberInput.svelte';
  import TextAreaInput from '#lib/components/ui/TextAreaInput.svelte';

  const g = assessment.data.globalFunctioning;
</script>

<Fieldset legend="Global Functioning (GAF)">
  <p class="hint">The clinician's own rating on the Global Assessment of Functioning scale.</p>

  <Field
    label="GAF Score"
    description="Rate from 1 to 100. Use the worse of symptom severity and functioning. The form does not calculate it."
    inputId="gafScore"
  >
    <NumberInput
      id="gafScore"
      aria-describedby="gafScore-desc"
      label="GAF score"
      min={1}
      max={100}
      step={1}
      bind:value={g.gafScore}
    />
  </Field>
  <Field label="Reason for the rating" inputId="gafRationale">
    <TextAreaInput
      id="gafRationale"
      label="Reason for the rating"
      rows={3}
      bind:value={g.gafRationale}
    />
  </Field>
</Fieldset>
