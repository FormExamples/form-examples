<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.rotation;
</script>

<Fieldset legend="Step 5 of 6 — Step 3 — Active range of motion">
  <p class="hint">Only assess if Step 1 is all NO and Step 2 has at least one YES.</p>

  <Field label="Able to actively rotate neck 45 degrees left AND right?">
    <RadioGroup label="Able to actively rotate neck 45 degrees left AND right?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rotation-canRotate45Degrees"
          value="yes"
          bind:group={s.canRotate45Degrees}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="rotation-canRotate45Degrees"
          value="no"
          bind:group={s.canRotate45Degrees}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
