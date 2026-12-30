<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.labs;
</script>

<Fieldset legend="Step 5 of 6 — Laboratory results (LS)">
  <p class="hint">Leukocytosis &gt;10 (+2) and neutrophilia / left shift &gt;75% (+1).</p>

  <Field label="L — Leukocytosis (WBC &gt; 10.0 x10^9/L)?">
    <RadioGroup label="L — Leukocytosis (WBC &gt; 10.0 x10^9/L)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="labs-leukocytosis"
          value="no"
          bind:group={s.leukocytosis}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="labs-leukocytosis"
          value="yes"
          bind:group={s.leukocytosis}
        />
        Yes (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="S — Left shift (neutrophils &gt; 75%)?">
    <RadioGroup label="S — Left shift (neutrophils &gt; 75%)?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="labs-leftShift"
          value="no"
          bind:group={s.leftShift}
        />
        No (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="labs-leftShift"
          value="yes"
          bind:group={s.leftShift}
        />
        Yes (+1)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
