<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextInput, RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.identification;
</script>

<Fieldset legend="Step 2 of 5 — Patient identification">
  <p class="hint">Local patient identifier and relevant baseline demographics.</p>

  <Field label="Patient identifier" required inputId="identification-patientIdentifier">
    <TextInput
      id="identification-patientIdentifier"
      label="Patient identifier"
      placeholder="e.g. NHS-1001"
      required
      bind:value={s.patientIdentifier}
    />
  </Field>

  <Field label="Child age cohort">
    <RadioGroup label="Child age cohort">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="identification-ageGroup"
          value="under-2"
          bind:group={s.ageGroup}
        />
        Under 2 years
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="identification-ageGroup"
          value="2-and-older"
          bind:group={s.ageGroup}
        />
        2 years and older
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
