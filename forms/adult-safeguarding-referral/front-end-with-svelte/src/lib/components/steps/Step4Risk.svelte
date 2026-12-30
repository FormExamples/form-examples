<script lang="ts">
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import Fieldset from '@lilydesignsystem/svelte-headless/Fieldset';
  import Field from '@lilydesignsystem/svelte-headless/Field';
  import { RadioGroup } from '@lilydesignsystem/svelte-headless';

  const s = assessment.data.risk;
</script>

<Fieldset legend="Step 4 of 6 — Immediate risk &amp; public-interest factors">
  <p class="hint">
    Screen for immediate physical danger, criminal offences, coercion, or risk to others.
  </p>

  <Field label="Is the adult in immediate danger right now?">
    <RadioGroup label="Is the adult in immediate danger right now?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-immediateDanger"
          value="yes"
          bind:group={s.immediateDanger}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-immediateDanger"
          value="no"
          bind:group={s.immediateDanger}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Is a criminal offence suspected?">
    <RadioGroup label="Is a criminal offence suspected?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-suspectedCrime"
          value="yes"
          bind:group={s.suspectedCrime}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-suspectedCrime"
          value="no"
          bind:group={s.suspectedCrime}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Are other adults or children at risk of harm?">
    <RadioGroup label="Are other adults or children at risk of harm?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-othersAtRisk"
          value="yes"
          bind:group={s.othersAtRisk}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-othersAtRisk"
          value="no"
          bind:group={s.othersAtRisk}
        />
        No
      </label>
    </RadioGroup>
  </Field>

  <Field label="Is coercion, undue influence, or duress suspected?">
    <RadioGroup label="Is coercion, undue influence, or duress suspected?">
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-coercionOrDuress"
          value="yes"
          bind:group={s.coercionOrDuress}
        />
        Yes
      </label>
      <label>
        <input
          type="radio"
          class="radio-input"
          name="risk-coercionOrDuress"
          value="no"
          bind:group={s.coercionOrDuress}
        />
        No
      </label>
    </RadioGroup>
  </Field>
</Fieldset>
