<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.diagnostic;
</script>

<Fieldset legend="Step 5 of 7 — Diagnostic threshold &amp; causative nexus (MCA s.2)">
  <p class="hint">
    Establish whether an impairment/disturbance of mind or brain exists and causes any functional
    inability.
  </p>

  <Field label="Is there an impairment or disturbance in the functioning of mind or brain?">
    <RadioGroup label="Is there an impairment or disturbance in the functioning of mind or brain?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="diagnostic-impairmentPresent"
          value="yes"
          bind:group={s.impairmentPresent}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="diagnostic-impairmentPresent"
          value="no"
          bind:group={s.impairmentPresent}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Is the functional inability caused by that impairment (causative nexus)?">
    <RadioGroup label="Is the functional inability caused by that impairment (causative nexus)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="diagnostic-causativeNexus"
          value="yes"
          bind:group={s.causativeNexus}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="diagnostic-causativeNexus"
          value="no"
          bind:group={s.causativeNexus}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
