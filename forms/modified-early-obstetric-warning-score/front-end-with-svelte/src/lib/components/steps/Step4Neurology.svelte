<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.neuro;
</script>

<Fieldset legend="Step 4 of 6 — Neurological status">
  <p class="hint">Level of consciousness using the AVPU scale.</p>

  <Field label="AVPU neurological response">
    <RadioGroup label="AVPU neurological response">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="neuro-neuroResponse"
          value="alert"
          bind:group={s.neuroResponse}
        />
        Alert (Green)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="neuro-neuroResponse"
          value="voice"
          bind:group={s.neuroResponse}
        />
        Responds to Voice (Yellow)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="neuro-neuroResponse"
          value="pain"
          bind:group={s.neuroResponse}
        />
        Responds to Pain (Red)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="neuro-neuroResponse"
          value="unresponsive"
          bind:group={s.neuroResponse}
        />
        Unresponsive (Red)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
