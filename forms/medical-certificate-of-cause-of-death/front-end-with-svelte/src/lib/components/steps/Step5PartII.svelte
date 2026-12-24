<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { TextAreaInput, TextInput } from '@lilydesignsystem/svelte-headless';

  const p = assessment.data.partII;
</script>

<Fieldset legend="Step 5 of 6 — Part II: contributory conditions">
  <p class="hint">
    Other significant conditions that contributed to the death but were not part of the direct Part
    I sequence.
  </p>

  <Field label="Contributory conditions" inputId="partII-partIiConditions">
    <TextAreaInput
      autoResize
      id="partII-partIiConditions"
      label="Contributory conditions"
      rows={3}
      placeholder="Other significant conditions contributing to death."
      bind:value={p.partIiConditions}
    />
  </Field>

  <Field label="Interval (optional)" inputId="partII-partIiInterval">
    <TextInput
      id="partII-partIiInterval"
      label="Interval (optional)"
      placeholder="e.g. 20 years"
      bind:value={p.partIiInterval}
    />
  </Field>
</Fieldset>
