<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.fourTs;
</script>

<Fieldset legend="Step 3 of 4 — The 4Ts criteria (0–2 points each)">
  <p class="hint">Score Thrombocytopenia, Timing, Thrombosis, and oTher causes.</p>

  <Field label="1. Thrombocytopenia">
    <RadioGroup label="1. Thrombocytopenia">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-thrombocytopenia"
          value="drop-under-30-or-nadir-under-10"
          bind:group={s.thrombocytopenia}
        />
        Fall &lt;30% or nadir &lt;10 x10^9/L (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-thrombocytopenia"
          value="drop-30-to-50-or-nadir-10-19"
          bind:group={s.thrombocytopenia}
        />
        Fall 30–50% or nadir 10–19 x10^9/L (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-thrombocytopenia"
          value="drop-over-50-nadir-20"
          bind:group={s.thrombocytopenia}
        />
        Fall &gt;50% and nadir &gt;=20 x10^9/L (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="2. Timing of platelet count fall">
    <RadioGroup label="2. Timing of platelet count fall">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-timing"
          value="within-4d-no-recent-exposure"
          bind:group={s.timing}
        />
        &lt;=4 days without recent heparin exposure (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-timing"
          value="consistent-unclear-or-after-10d"
          bind:group={s.timing}
        />
        Consistent with days 5–10 (unclear), &gt;10 days, or &lt;=1d with prior heparin 30–100d ago (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-timing"
          value="days-5-to-10-or-prior-30d"
          bind:group={s.timing}
        />
        Clear onset days 5–10, or &lt;=1 day with heparin within 30 days (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="3. Thrombosis or other sequelae">
    <RadioGroup label="3. Thrombosis or other sequelae">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-thrombosis"
          value="none"
          bind:group={s.thrombosis}
        />
        None (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-thrombosis"
          value="progressive-recurrent-or-suspected"
          bind:group={s.thrombosis}
        />
        Progressive/recurrent thrombosis, non-necrotizing skin lesions, or suspected thrombosis (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-thrombosis"
          value="new-thrombosis-or-skin-necrosis"
          bind:group={s.thrombosis}
        />
        New confirmed thrombosis, skin necrosis, or acute systemic reaction (+2)
      </label>
    </RadioGroup>
  </Field>

  <Field label="4. Other causes for thrombocytopenia">
    <RadioGroup label="4. Other causes for thrombocytopenia">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-otherCauses"
          value="definite"
          bind:group={s.otherCauses}
        />
        Definite other cause present (0)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-otherCauses"
          value="possible"
          bind:group={s.otherCauses}
        />
        Possible other cause present (+1)
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="fourTs-otherCauses"
          value="none-apparent"
          bind:group={s.otherCauses}
        />
        No other cause apparent (+2)
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
