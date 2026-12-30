<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.functional;
</script>

<Fieldset legend="Step 4 of 7 — Functional test (MCA s.3)">
  <p class="hint">Assess all four functional abilities for this specific decision.</p>

  <Field label="Can the person understand the relevant information?">
    <RadioGroup label="Can the person understand the relevant information?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="functional-canUnderstand"
          value="yes"
          bind:group={s.canUnderstand}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="functional-canUnderstand"
          value="no"
          bind:group={s.canUnderstand}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Can the person retain the information long enough to decide?">
    <RadioGroup label="Can the person retain the information long enough to decide?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="functional-canRetain"
          value="yes"
          bind:group={s.canRetain}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="functional-canRetain"
          value="no"
          bind:group={s.canRetain}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Can the person use or weigh the information as part of deciding?">
    <RadioGroup label="Can the person use or weigh the information as part of deciding?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="functional-canUseOrWeigh"
          value="yes"
          bind:group={s.canUseOrWeigh}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="functional-canUseOrWeigh"
          value="no"
          bind:group={s.canUseOrWeigh}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Can the person communicate their decision (by any means)?">
    <RadioGroup label="Can the person communicate their decision (by any means)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="functional-canCommunicate"
          value="yes"
          bind:group={s.canCommunicate}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="functional-canCommunicate"
          value="no"
          bind:group={s.canCommunicate}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
