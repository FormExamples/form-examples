<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.cardiorenal;
</script>

<Fieldset legend="Step 4 of 6 — Blood pressure &amp; renal status">
  <p class="hint">Check blood pressure control, urine ACR, and eGFR trend.</p>

  <Field label="Blood pressure at target (&lt;=140/90 mmHg)?">
    <RadioGroup label="Blood pressure at target (&lt;=140/90 mmHg)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cardiorenal-bpControlled"
          value="yes"
          bind:group={s.bpControlled}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cardiorenal-bpControlled"
          value="no"
          bind:group={s.bpControlled}
        />
        No (+1)
      </label>
    </RadioGroup>
  </Field>

  <Field label="Elevated urine ACR (&gt;=3 mg/mmol) or progressive eGFR decline?">
    <RadioGroup label="Elevated urine ACR (&gt;=3 mg/mmol) or progressive eGFR decline?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cardiorenal-albuminuriaPresent"
          value="no"
          bind:group={s.albuminuriaPresent}
        />
        No
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="cardiorenal-albuminuriaPresent"
          value="yes"
          bind:group={s.albuminuriaPresent}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
